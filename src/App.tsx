import ArtworkTable from './components/ArtworkTable';

function App() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 border-l-4 border-blue-500 pl-4">
          <h1 className="text-4xl font-black tracking-tight text-white">
            ART <span className="text-blue-500">ARCHIVE</span>
          </h1>
          <p className="text-slate-400 mt-2 italic">
            Art Institute of Chicago API Explorer
          </p>
        </header>
        
        <main>
          <ArtworkTable />
        </main>
        
        <footer className="mt-12 text-center text-slate-500 text-xs uppercase tracking-widest">
            React Internship Assignment • 2026
        </footer>
      </div>
    </div>
  );
}

export default App;