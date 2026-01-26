# app.py
from flask import Flask, render_template, request, jsonify, send_file
from db import get_connection
import pandas as pd
from io import BytesIO
from datetime import datetime
from aliases_01 import (
    renombrar_ct,
    renombrar_emi,
    renombrar_inv,
    renombrar_med,
    renombrar_ppc,
    renombrar_rgs,
    get_alias,
    ALIAS_TABLAS
)

app = Flask(__name__)

# =========================================================
# Hacer que get_alias y ALIAS_TABLAS estén disponibles en todos los templates
# =========================================================
@app.context_processor
def inject_aliases():
    return dict(get_alias=get_alias, ALIAS_TABLAS=ALIAS_TABLAS)

# =========================================================
# FUNCIÓN UNIVERSAL PARA OBTENER DATOS (con alias)
# =========================================================
def obtener_datos_filtrados(tabla, columnas_alias, tipo_equipo, fecha_inicio, fecha_fin, granularidad_min):
    # Mapear alias a nombres reales
    alias_dicts = {
        "CT": renombrar_ct,
        "EMI": renombrar_emi,
        "INV": renombrar_inv,
        "MED": renombrar_med,
        "PPC": renombrar_ppc,
        "RGS": renombrar_rgs
    }
    diccionario = alias_dicts.get(tipo_equipo, {})
    
    # Crear lista de columnas reales que existen en la BD
    columnas_real = [col for col, alias in diccionario.items() if alias in columnas_alias]

    if not columnas_real:
        return []

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    segundos = granularidad_min * 60

    # Dividir columnas en calculadas (_avg, _max, _min) y normales
    columnas_calculo = [c for c in columnas_real if c.lower().endswith(("_avg", "_max", "_min"))]
    columnas_normales = [c for c in columnas_real if c not in columnas_calculo]

    filas_resultado = []

    # ---- columnas calculadas
    if columnas_calculo:
        selects = []
        for col in columnas_calculo:
            if col.lower().endswith("_avg"):
                selects.append(f"AVG({col}) AS `{get_alias(col, tipo_equipo)}`")
            elif col.lower().endswith("_max"):
                selects.append(f"MAX({col}) AS `{get_alias(col, tipo_equipo)}`")
            elif col.lower().endswith("_min"):
                selects.append(f"MIN({col}) AS `{get_alias(col, tipo_equipo)}`")

        query = f"""
            SELECT
                DATE_ADD(
                    '1970-01-01',
                    INTERVAL FLOOR(
                        TIMESTAMPDIFF(SECOND, '1970-01-01', ts) / %s
                    ) * %s SECOND
                ) AS intervalo,
                {", ".join(selects)}
            FROM datos_iguana.{tabla}
            WHERE ts BETWEEN %s AND %s
            GROUP BY intervalo
            ORDER BY intervalo ASC
        """
        cursor.execute(query, (segundos, segundos, fecha_inicio, fecha_fin))
        filas_resultado.extend(cursor.fetchall())

    # ---- columnas normales
    if columnas_normales:
        selects = [f"`{col}` AS `{get_alias(col, tipo_equipo)}`" for col in columnas_normales]
        query = f"""
            SELECT ts AS intervalo, {", ".join(selects)}
            FROM datos_iguana.{tabla}
            WHERE ts BETWEEN %s AND %s
            ORDER BY ts ASC
        """
        cursor.execute(query, (fecha_inicio, fecha_fin))
        filas_resultado.extend(cursor.fetchall())

    cursor.close()
    conn.close()
    return filas_resultado

# =========================================================
# IDENTIFICAR TIPO DE EQUIPO POR TABLA
# =========================================================
def tipo_equipo_por_tabla(tabla):
    tabla = tabla.lower()
    if tabla.startswith("ct"): return "CT"
    elif tabla.startswith("emi"): return "EMI"
    elif tabla.startswith("inv"): return "INV"
    elif tabla.startswith("med"): return "MED"
    elif tabla.startswith("ppc"): return "PPC"
    elif tabla.startswith("rgs"): return "RGS"
    return None

# =========================================================
# DASHBOARD PRINCIPAL
# =========================================================
@app.route("/", methods=["GET", "POST"])
def index():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SHOW TABLES")
    tablas = [list(t.values())[0] for t in cursor.fetchall()]

    datos_por_tabla = {}
    columnas_seleccionadas = {}
    columnas_por_tabla = {}
    fecha_inicio = ""
    fecha_fin = ""
    granularidad_min = 5

    for tabla in tablas:
        cursor.execute(f"DESCRIBE {tabla}")
        cols = [c["Field"] for c in cursor.fetchall() if c["Field"] != "ts"]
        tipo = tipo_equipo_por_tabla(tabla)
        cols_renombradas = [get_alias(c, tipo) for c in cols] if tipo else cols
        columnas_por_tabla[tabla] = cols_renombradas

    if request.method == "POST":
        # Obtener fechas y normalizar el separador (Espacio -> T)
        fecha_inicio_raw = request.form.get("fecha_inicio", "")
        fecha_fin_raw = request.form.get("fecha_fin", "")
        
        fecha_inicio = fecha_inicio_raw.replace(" ", "T")
        fecha_fin = fecha_fin_raw.replace(" ", "T")
        granularidad_min = int(request.form.get("granularidad", 5))

        # Conversión segura a objeto datetime
        fecha_inicio_dt = datetime.strptime(fecha_inicio, "%Y-%m-%dT%H:%M")
        fecha_fin_dt = datetime.strptime(fecha_fin, "%Y-%m-%dT%H:%M")

        tablas_sel = request.form.getlist("tablas")
        exportar_excel = request.form.get("exportar_excel") == "1"

        for tabla in tablas_sel:
            cols_sel = request.form.getlist(f"columnas_{tabla}")
            columnas_seleccionadas[tabla] = cols_sel
            if not cols_sel: continue

            tipo = tipo_equipo_por_tabla(tabla)
            datos = obtener_datos_filtrados(
                tabla, cols_sel, tipo,
                fecha_inicio_dt, fecha_fin_dt, granularidad_min
            )
            datos_por_tabla[tabla] = datos

        if exportar_excel and datos_por_tabla:
            return generar_excel(datos_por_tabla, columnas_seleccionadas)

    cursor.close()
    conn.close()

    return render_template(
        "index.html",
        tablas=tablas,
        datos_por_tabla=datos_por_tabla,
        columnas_seleccionadas=columnas_seleccionadas,
        columnas_por_tabla=columnas_por_tabla,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_fin,
        granularidad_min=granularidad_min,
        get_alias=get_alias,
        tipo_equipo_por_tabla=tipo_equipo_por_tabla,
        renombrar_ct=renombrar_ct,
        renombrar_emi=renombrar_emi,
        renombrar_inv=renombrar_inv,
        renombrar_med=renombrar_med,
        renombrar_ppc=renombrar_ppc,
        renombrar_rgs=renombrar_rgs
    )

# =========================================================
# TABLA COMPLETA
# =========================================================
@app.route("/tabla-completa/<tabla>")
def ver_tabla_completa(tabla):
    # Normalizar fechas también en los argumentos GET
    fecha_inicio = request.args.get("fecha_inicio", "").replace(" ", "T")
    fecha_fin = request.args.get("fecha_fin", "").replace(" ", "T")
    columnas = request.args.getlist("columnas")
    granularidad_min = int(request.args.get("granularidad", 5))

    fecha_inicio_dt = datetime.strptime(fecha_inicio, "%Y-%m-%dT%H:%M")
    fecha_fin_dt = datetime.strptime(fecha_fin, "%Y-%m-%dT%H:%M")

    tipo = tipo_equipo_por_tabla(tabla)
    datos = obtener_datos_filtrados(tabla, columnas, tipo, fecha_inicio_dt, fecha_fin_dt, granularidad_min)

    return render_template(
        "tabla_completa.html",
        tabla=tabla,
        columnas=columnas,
        datos=datos,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_fin
    )

# =========================================================
# COLUMNAS DE TABLA (AJAX)
# =========================================================
@app.route("/columnas/<tabla>")
def columnas(tabla):
    tipo = tipo_equipo_por_tabla(tabla)
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute(f"DESCRIBE {tabla}")
    columnas_bd = [c["Field"] for c in cursor.fetchall() if c["Field"] != "ts"]
    cursor.close()
    conn.close()

    columnas_renombradas = [get_alias(c, tipo) for c in columnas_bd] if tipo else columnas_bd
    return jsonify(columnas_renombradas)

# =========================================================
# EXPORTAR EXCEL (RUTA ESPECÍFICA)
# =========================================================
@app.route("/export_excel", methods=["POST"])
def export_excel():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Verificar que tenemos datos para exportar
        if 'datos_por_tabla' not in data or 'columnas_seleccionadas' not in data:
            return jsonify({"error": "Missing required data"}), 400

        datos_por_tabla = data['datos_por_tabla']
        columnas_seleccionadas = data['columnas_seleccionadas']

        # Usar la función existente generar_excel
        return generar_excel(datos_por_tabla, columnas_seleccionadas)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# =========================================================
# EXPORTAR EXCEL
# =========================================================
def generar_excel(datos_por_tabla, columnas_seleccionadas):
    output = BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        for tabla, filas in datos_por_tabla.items():
            if filas:
                df = pd.DataFrame(filas)
                df.to_excel(writer, index=False, sheet_name=tabla[:31])
    output.seek(0)
    return send_file(output, download_name="datos_iguana.xlsx", as_attachment=True)

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
