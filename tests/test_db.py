import mysql.connector

conexion = mysql.connector.connect(
    host="127.0.0.1",
    user="root",
    password="root",
    database="datos_iguana"
)

if conexion.is_connected():
    print("✅ Conectado correctamente a MySQL")

conexion.close()