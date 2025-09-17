import { ServiceOrder, Client, WorkshopSettings, Repair, AdvanceNote } from '../types';

// Se declara la variable XLSX como global, ya que se carga a través de una etiqueta <script> en index.html
// Esto evita problemas con el empaquetador (Vite/Rollup) durante la compilación.
declare const XLSX: any;

interface BackupData {
    orders: ServiceOrder[];
    clients: Client[];
    settings: WorkshopSettings;
    repairs: Repair[];
    advanceNotes: AdvanceNote[];
}

const getFormattedDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const exportDataToExcel = async (data: BackupData): Promise<void> => {
    try {
        const { utils, writeFile } = XLSX;
        const { orders, clients, settings, repairs, advanceNotes } = data;

        const flatOrders = orders.map(order => ({
            ...order,
            device: JSON.stringify(order.device),
            history: JSON.stringify(order.history),
        }));
        
        const flatAdvanceNotes = (advanceNotes || []).map(note => ({
            ...note,
            history: JSON.stringify(note.history),
        }));

        const ordersSheet = utils.json_to_sheet(flatOrders);
        const clientsSheet = utils.json_to_sheet(clients);
        const repairsSheet = utils.json_to_sheet(repairs || []);
        const settingsSheet = utils.json_to_sheet([settings]);
        const advanceNotesSheet = utils.json_to_sheet(flatAdvanceNotes);

        const workbook = utils.book_new();
        utils.book_append_sheet(workbook, ordersSheet, 'Órdenes');
        utils.book_append_sheet(workbook, clientsSheet, 'Clientes');
        utils.book_append_sheet(workbook, repairsSheet, 'Reparaciones');
        utils.book_append_sheet(workbook, advanceNotesSheet, 'Anticipos');
        utils.book_append_sheet(workbook, settingsSheet, 'Configuración');

        const fileName = `Respaldo_Taller_${getFormattedDate()}.xlsx`;
        writeFile(workbook, fileName);
    } catch (error) {
        console.error("Error al exportar datos a Excel:", error);
        alert("Ocurrió un error al crear el archivo de respaldo. Revisa la consola para más detalles.");
    }
};

export const importDataFromExcel = (file: File): Promise<BackupData> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                if (!event.target?.result) {
                    return reject(new Error("No se pudo leer el archivo."));
                }
                
                const { read, utils } = XLSX;
                
                const data = new Uint8Array(event.target.result as ArrayBuffer);
                const workbook = read(data, { type: 'array' });

                const ordersSheet = workbook.Sheets['Órdenes'];
                const clientsSheet = workbook.Sheets['Clientes'];
                const settingsSheet = workbook.Sheets['Configuración'];
                const repairsSheet = workbook.Sheets['Reparaciones'];
                const advanceNotesSheet = workbook.Sheets['Anticipos'];

                if (!ordersSheet || !clientsSheet || !settingsSheet) {
                    return reject(new Error("El archivo de respaldo es inválido o está corrupto. Faltan las hojas 'Órdenes', 'Clientes' o 'Configuración'."));
                }

                const ordersData: any[] = utils.sheet_to_json(ordersSheet);
                const clientsData: Client[] = utils.sheet_to_json(clientsSheet);
                const settingsData: WorkshopSettings[] = utils.sheet_to_json(settingsSheet);
                const repairsData: Repair[] = repairsSheet ? utils.sheet_to_json(repairsSheet) : [];
                const advanceNotesData: any[] = advanceNotesSheet ? utils.sheet_to_json(advanceNotesSheet) : [];
                
                const restoredOrders: ServiceOrder[] = ordersData.map(order => ({
                    ...order,
                    device: JSON.parse(order.device || '{}'),
                    history: JSON.parse(order.history || '[]'),
                    estimatedCost: Number(order.estimatedCost) || 0,
                    finalCost: Number(order.finalCost) || 0,
                    advancePayment: Number(order.advancePayment) || 0,
                }));

                if (!settingsData[0]) {
                     return reject(new Error("No se encontró la información de configuración en el archivo de respaldo."));
                }

                const restoredClients: Client[] = clientsData.map(client => ({
                    ...client,
                    visitCount: Number(client.visitCount) || 0,
                }));

                 const restoredRepairs: Repair[] = repairsData.map(repair => ({
                    ...repair,
                    price: Number(repair.price) || 0,
                }));

                const restoredAdvanceNotes: AdvanceNote[] = advanceNotesData.map(note => ({
                    ...note,
                    history: JSON.parse(note.history || '[]'),
                    totalAmount: Number(note.totalAmount) || 0,
                    advanceAmount: Number(note.advanceAmount) || 0,
                }));


                resolve({
                    orders: restoredOrders,
                    clients: restoredClients,
                    settings: settingsData[0],
                    repairs: restoredRepairs,
                    advanceNotes: restoredAdvanceNotes,
                });

            } catch (error) {
                console.error("Error al importar datos desde Excel:", error);
                if (error instanceof SyntaxError) {
                    reject(new Error("El archivo parece estar corrupto. Hubo un error al procesar los datos internos (JSON)."));
                } else {
                    reject(error as Error);
                }
            }
        };

        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};