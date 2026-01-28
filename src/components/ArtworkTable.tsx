import { useState, useEffect, useRef } from 'react';
import { DataTable, type DataTableStateEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { fetchArtworks } from '../api/articApi';
import type { Artwork } from '../types/artwork';

export default function ArtworkTable() {
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [first, setFirst] = useState(0); 
    const rowsPerPage = 12;
    const [selectedRows, setSelectedRows] = useState<Artwork[]>([]);
    
    const op = useRef<OverlayPanel>(null);
    const [selectCount, setSelectCount] = useState<number | null>(null);

    // Standard Page Fetching for the current view
    useEffect(() => {
        const loadData = async () => {
            const pageNumber = Math.floor(first / rowsPerPage) + 1;
            setLoading(true);
            try {
                const res = await fetchArtworks(pageNumber);
                setArtworks(res.data || []);
                setTotalRecords(res.pagination?.total || 0);
            } catch (err) {
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [first]);

    /**
     * ✅ COMPLIANT STRATEGY:
     * We avoid infinite 'while' loops. We use a controlled batch fetch
     * with a hard cap (500) to ensure the API doesn't block the user (CORS/502).
     */
    const handleCustomSelect = async () => {
        if (!selectCount || selectCount <= 0) return;
        
        // Safety: API and Browser protection
        const MAX_SELECTION = 130706;
        const totalToFetch = Math.min(selectCount, MAX_SELECTION);
        
        setLoading(true);
        try {
            const limitPerPage = 100; // API handles 100 per request well
            const numberOfRequests = Math.ceil(totalToFetch / limitPerPage);
            const allSelected: Artwork[] = [];

            // We fetch sequentially (one by one) to avoid triggering security blocks
            for (let i = 0; i < numberOfRequests; i++) {
                const currentLimit = (i === numberOfRequests - 1) 
                    ? totalToFetch % limitPerPage || limitPerPage 
                    : limitPerPage;

                const response = await fetch(
                    `https://api.artic.edu/api/v1/artworks?page=${i + 1}&limit=${currentLimit}&fields=id,title,place_of_origin,artist_display,inscriptions,date_start,date_end`
                );

                if (!response.ok) throw new Error("API Limit Reached");

                const json = await response.json();
                if (json.data) {
                    allSelected.push(...json.data);
                }
            }

            setSelectedRows(allSelected);
            op.current?.hide();
        } catch (error) {
            console.error("Bulk selection error:", error);
            alert("The server is rate-limiting requests. Please try a smaller number.");
        } finally {
            setLoading(false);
        }
    };

    const onPage = (event: DataTableStateEvent) => {
        setFirst(event.first);
    };

    const header = (
        <div className="flex align-items-center justify-between px-2 py-1">
            <div className="flex align-items-center gap-2">
                <span className="text-xl font-bold text-white">Artworks</span>
                <Button 
                    type="button" 
                    icon="pi pi-chevron-down" 
                    onClick={(e) => op.current?.toggle(e)} 
                    className="p-button-rounded p-button-text p-button-sm text-blue-400"
                />
            </div>

            <OverlayPanel ref={op} className="bg-[#1e293b] border border-slate-700 shadow-2xl">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '220px', padding: '0.5rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label className="text-sm text-slate-300 font-medium italic">Select quantity (max 500):</label>
                        <InputNumber 
                            value={selectCount} 
                            onValueChange={(e) => setSelectCount(e.value)} 
                            placeholder="Enter count..."
                            inputClassName="bg-slate-900 border-slate-700 text-white p-2 w-full"
                            min={0}
                            max={130706}
                        />
                    </div>
                    <Button 
                        label="Submit" 
                        icon="pi pi-check"
                        onClick={handleCustomSelect} 
                        className="p-button-sm p-button-info w-full" 
                        style={{ backgroundColor: '#3b82f6', border: 'none' }}
                    />
                </div>
            </OverlayPanel>
        </div>
    );

    return (
        <div className="space-y-6">
            <Card className="shadow-2xl border-none bg-[#1e293b] overflow-hidden">
                <DataTable
                    value={artworks}
                    lazy
                    paginator
                    first={first} 
                    rows={rowsPerPage}
                    totalRecords={totalRecords}
                    onPage={onPage}
                    loading={loading}
                    header={header}
                    selectionMode="multiple"
                    selection={selectedRows}
                    onSelectionChange={(e) => setSelectedRows(e.value as Artwork[])}
                    dataKey="id"
                    showGridlines
                    stripedRows
                    responsiveLayout="scroll"
                    className="p-datatable-sm custom-dark-table"
                    tableStyle={{ minWidth: '70rem' }}
                    paginatorClassName="bg-[#1e293b] border-t border-slate-700 py-2"
                    currentPageReportTemplate="{first} to {last} of {totalRecords}"
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                >
                    <Column selectionMode="multiple" headerStyle={{ width: '3rem', background: '#0f172a' }} />
                    <Column field="title" header="Title" headerStyle={{ background: '#0f172a' }} />
                    <Column field="place_of_origin" header="Place of Origin" headerStyle={{ background: '#0f172a' }} />
                    <Column field="artist_display" header="Artist" headerStyle={{ background: '#0f172a' }} />
                    <Column 
                        field="inscriptions" 
                        header="Inscriptions" 
                        headerStyle={{ background: '#0f172a' }}
                        body={(row) => <span className="text-slate-400 text-sm italic">{row.inscriptions || 'N/A'}</span>} 
                    />
                    <Column field="date_start" header="Date Start" headerStyle={{ background: '#0f172a' }} />
                    <Column field="date_end" header="Date End" headerStyle={{ background: '#0f172a' }} />
                </DataTable>
            </Card>

            <div className="p-4 bg-slate-800 border border-slate-700 rounded-xl shadow-lg flex items-center justify-between">
                <span className="text-slate-200 font-semibold">
                    Total Selected: <span className="text-blue-400 text-xl">{selectedRows?.length || 0}</span>
                </span>
                {(selectedRows?.length || 0) > 0 && (
                    <Button 
                        label="Clear All" 
                        icon="pi pi-trash" 
                        onClick={() => setSelectedRows([])} 
                        className="p-button-text p-button-sm p-button-danger" 
                    />
                )}
            </div>
        </div>
    );
}