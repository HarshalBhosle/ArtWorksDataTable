import { useState, useEffect } from 'react';
import { DataTable, type DataTableStateEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { fetchArtworks } from '../api/articApi';
import type { Artwork } from '../types/artwork';

export default function ArtworkTable() {
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    
    // Switch to 'first' for better PrimeReact sync
    const [first, setFirst] = useState(0); 
    const rowsPerPage = 12;

    const [selectedRows, setSelectedRows] = useState<Artwork[]>([]);

    /**
     * Logic: 
     * 1. Calculate the page number from the 'first' index.
     * 2. Fetch data whenever 'first' changes.
     */
    useEffect(() => {
        const loadData = async () => {
            const pageNumber = Math.floor(first / rowsPerPage) + 1;
            setLoading(true);
            try {
                const res = await fetchArtworks(pageNumber);
                setArtworks(res.data);
                setTotalRecords(res.pagination.total);
            } catch (err) {
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [first]); // Triggers fetch on page change

    const onPage = (event: DataTableStateEvent) => {
        // This updates the internal index, causing the useEffect to run
        setFirst(event.first);
    };

    return (
        <div className="space-y-6">
            <Card className="shadow-2xl border-none bg-[#1e293b]">
                <DataTable
                    value={artworks}
                    lazy
                    paginator
                    // Crucial: Bind 'first' so the UI highlights the correct page number
                    first={first} 
                    rows={rowsPerPage}
                    totalRecords={totalRecords}
                    onPage={onPage}
                    loading={loading}
                    
                    // Persistent Selection logic
                    selectionMode="multiple"
                    selection={selectedRows}
                    onSelectionChange={(e) => setSelectedRows(e.value as Artwork[])}
                    dataKey="id"
                    
                    // Styling
                    showGridlines
                    stripedRows
                    responsiveLayout="scroll"
                    className="p-datatable-sm custom-dark-table"
                    tableStyle={{ minWidth: '70rem' }}
                    paginatorClassName="bg-[#1e293b] border-t border-gray-700"
                    currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                >
                    <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
                    <Column field="title" header="Title" />
                    <Column field="place_of_origin" header="Place of Origin" />
                    <Column field="artist_display" header="Artist" />
                    <Column 
                        field="inscriptions" 
                        header="Inscriptions" 
                        body={(row) => <span className="text-gray-400">{row.inscriptions || 'N/A'}</span>} 
                    />
                    <Column field="date_start" header="Start Date" />
                    <Column field="date_end" header="End Date" />
                </DataTable>
            </Card>

            {/* Selection UI */}
            <div className="p-4 bg-slate-800 border border-slate-700 rounded-xl shadow-inner">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-slate-200 font-semibold text-lg">Selection Tracker</h3>
                        <p className="text-slate-400 text-sm">Persistence is active across all pages.</p>
                    </div>
                    <div className="bg-blue-600 px-4 py-2 rounded-lg text-white font-bold">
                        {selectedRows.length} Selected
                    </div>
                </div>
                
                {selectedRows.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 max-h-24 overflow-y-auto p-2 bg-slate-900 rounded-md">
                        {selectedRows.map(item => (
                            <span key={item.id} className="bg-slate-700 text-blue-300 px-2 py-1 rounded text-[10px] border border-slate-600">
                                ID: {item.id}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}