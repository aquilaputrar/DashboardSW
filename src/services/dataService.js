import Papa from 'papaparse';

const GOOGLE_SHEETS_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=1087995481';
const CX_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=1393113457';
const QC_LOLOS_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=294019931';
const STATUS_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=0';
const CUSTOMER_DEMOGRAPHICS_CSV_URL = 'https://docs.google.com/spreadsheets/d/1Gok4uNalu5P5pRXrCWqcPwtOmodBuAZwI_L0OHH2gS8/export?format=csv&gid=2107496812';

// Parses currency string like "Rp587,552" or "-Rp1,193" to number
export const parseCurrency = (value) => {
    if (!value) return 0;
    if (typeof value === 'number') return value;

    // Clean string
    let cleanStr = value.toString().trim();

    // Handle empty or specific null-like cases
    if (cleanStr === '' || cleanStr === '-') return 0;

    // Detect negative
    const isNegative = cleanStr.includes('-');

    // Remove non-numeric characters (except dot/comma for decimals, but we assume Indonesian format)
    cleanStr = cleanStr.replace(/[^0-9]/g, '');

    const num = parseInt(cleanStr, 10);

    if (isNaN(num)) return 0;

    return isNegative ? -num : num;
};

// Parses datetime string "2026-03-02 21:53:26" to Date object or timestamp
export const parseDate = (dateStr) => {
    if (!dateStr) return null;
    // Normalize: replace space with T, then zero-pad single-digit hours
    // e.g. "2026-03-14 7:49:01" → "2026-03-14T07:49:01" (Chrome requires strict ISO 8601)
    const normalized = dateStr
        .replace(' ', 'T')
        .replace(/T(\d):/, 'T0$1:');
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
};

export const fetchInvoiceData = async () => {
    try {
        const response = await fetch(GOOGLE_SHEETS_CSV_URL);

        if (!response.ok) {
            throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
        }

        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const cleanedData = results.data.map(row => ({
                        status: row.status,
                        spk_number: row.spk_number,
                        customer_name: row.customer_name,
                        customer_phone: row.customer_phone,
                        status_pembayaran: row.status_pembayaran, // BB, BL, L
                        spk_status: row.spk_status, // SELESAI, BELUM SELESAI
                        amount_paid: parseCurrency(row.amount_paid),
                        total_bill: parseCurrency(row.total_bill),
                        discount: parseCurrency(row.discount),
                        shipping_cost: parseCurrency(row.shipping_cost),
                        remaining_balance: parseCurrency(row.remaining_balance),
                        estimasi_selesai: parseDate(row.estimasi_selesai),
                        created_at: parseDate(row.created_at),
                        updated_at: parseDate(row.updated_at)
                    })).filter(row => row.spk_number && row.total_bill > 0); // Filter out empty/invalid rows

                    resolve(cleanedData);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error fetching sheet data:", error);
        throw error;
    }
};

export const fetchCxIssueData = async () => {
    try {
        const response = await fetch(CX_SHEET_CSV_URL);

        if (!response.ok) {
            throw new Error(`Failed to fetch CX data: ${response.status} ${response.statusText}`);
        }

        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const cleanedData = results.data.map(row => ({
                        spk_number: row.spk_number,
                        customer_name: row.customer_name,
                        source: row.source,
                        status: row.status,
                        category: row.category,
                        desc_upper: row.desc_upper,
                        desc_sol: row.desc_sol,
                        desc_kondisi_bawaan: row.desc_kondisi_bawaan,
                        sug_service_1: row.sug_service_1,
                        resolution_notes: row.resolution_notes,
                        created_at: parseDate(row.created_at || row.Timestamp)
                    })).filter(row => row.spk_number || row.desc_kondisi_bawaan || row.desc_upper || row.desc_sol);

                    resolve(cleanedData);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error fetching CX sheet data:", error);
        throw error;
    }
};

export const fetchQcLolosData = async () => {
    try {
        const response = await fetch(QC_LOLOS_CSV_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch QC Lolos data: ${response.status} ${response.statusText}`);
        }
        const csvText = await response.text();
        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    // Filter empty rows if necessary
                    const validData = results.data.filter(row => Object.values(row).some(val => val && val.trim() !== ''));
                    resolve(validData);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error fetching QC Lolos sheet data:", error);
        throw error;
    }
};

export const fetchStatusData = async () => {
    try {
        const response = await fetch(STATUS_CSV_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch Status data: ${response.status} ${response.statusText}`);
        }
        const csvText = await response.text();
        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const validData = results.data.filter(row => row.ticket_number);
                    resolve(validData);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error fetching Status sheet data:", error);
        throw error;
    }
};

export const fetchCustomerData = async () => {
    try {
        const response = await fetch(CUSTOMER_DEMOGRAPHICS_CSV_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch Customer Demographics data: ${response.status} ${response.statusText}`);
        }
        const csvText = await response.text();
        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const validData = results.data
                        .filter(row => row.id)
                        .map(row => ({
                            id: row.id,
                            name: row.name,
                            province: row.province,
                            city: row.city,
                            district: row.district,
                            village: row.village,
                            postal_code: row.postal_code,
                            created_at: parseDate(row.created_at),
                            updated_at: parseDate(row.updated_at),
                        }));
                    resolve(validData);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error fetching Customer Demographics sheet data:", error);
        throw error;
    }
};
