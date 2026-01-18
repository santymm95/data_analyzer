# aliases.py

# Alias de tablas: nombres legibles para la app
ALIAS_TABLAS = {
    # Controladores CT
    'ct1': 'ct1',
    'ct2': 'ct2',
    'ct3': 'ct3',

    # Emisores
    'emi1': 'emi1',
    'emi2': 'emi2',

    # Inversores 1
    'inv1_1': 'inv1_1',
    'inv1_2': 'inv1_2',
    'inv1_3': 'inv1_3',
    'inv1_4': 'inv1_4',
    'inv1_5': 'inv1_5',
    'inv1_6': 'inv1_6',
    'inv1_7': 'inv1_7',
    'inv1_8': 'inv1_8',
    'inv1_9': 'inv1_9',
    'inv1_10': 'inv1_10',
    'inv1_11': 'inv1_11',
    'inv1_12': 'inv1_12',
    'inv1_13': 'inv1_13',
    'inv1_14': 'inv1_14',
    'inv1_15': 'inv1_15',
    'inv1_16': 'inv1_16',
    'inv1_17': 'inv1_17',
    'inv1_18': 'inv1_18',
    'inv1_19': 'inv1_19',
    'inv1_20': 'inv1_20',
    'inv1_21': 'inv1_21',
    'inv1_22': 'inv1_22',
    'inv1_23': 'inv1_23',
    'inv1_24': 'inv1_24',
    'inv1_25': 'inv1_25',
    'inv1_26': 'inv1_26',
    'inv1_27': 'inv1_27',
    'inv1_28': 'inv1_28',

    # Inversores 2
    'inv2_1': 'inv2_1',
    'inv2_2': 'inv2_2',
    'inv2_3': 'inv2_3',
    'inv2_4': 'inv2_4',
    'inv2_5': 'inv2_5',
    'inv2_6': 'inv2_6',
    'inv2_7': 'inv2_7',
    'inv2_8': 'inv2_8',
    'inv2_9': 'inv2_9',
    'inv2_10': 'inv2_10',
    'inv2_11': 'inv2_11',
    'inv2_12': 'inv2_12',
    'inv2_13': 'inv2_13',
    'inv2_14': 'inv2_14',
    'inv2_15': 'inv2_15',
    'inv2_16': 'inv2_16',
    'inv2_17': 'inv2_17',
    'inv2_18': 'inv2_18',
    'inv2_19': 'inv2_19',
    'inv2_20': 'inv2_20',

    # Inversores 3
    'inv3_1': 'inv3_1',
    'inv3_2': 'inv3_2',
    'inv3_3': 'inv3_3',
    'inv3_4': 'inv3_4',
    'inv3_5': 'inv3_5',
    'inv3_6': 'inv3_6',
    'inv3_7': 'inv3_7',
    'inv3_8': 'inv3_8',
    'inv3_9': 'inv3_9',
    'inv3_10': 'inv3_10',
    'inv3_11': 'inv3_11',
    'inv3_12': 'inv3_12',
    'inv3_13': 'inv3_13',
    'inv3_14': 'inv3_14',
    'inv3_15': 'inv3_15',
    'inv3_16': 'inv3_16',
    'inv3_17': 'inv3_17',
    'inv3_18': 'inv3_18',
    'inv3_19': 'inv3_19',
    'inv3_20': 'inv3_20',

    # Otros equipos
    'med': 'med',
    'ppc': 'ppc',
    'rgs1': 'rgs1',
    'rgs3': 'rgs3',
    'rgs4': 'rgs4',
}

def get_alias(tabla):
    """Devuelve el alias de la tabla si existe, sino el nombre original"""
    return ALIAS_TABLAS.get(tabla, tabla)
