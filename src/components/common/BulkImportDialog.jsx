import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, X, Loader2 } from 'lucide-react';

/**
 * BulkImportDialog — CSV/XLSX import using Papa Parse (client-side, no AI extraction).
 * Replaces the old base44.integrations.Core.ExtractDataFromUploadedFile call.
 */
export default function BulkImportDialog({
  open, onOpenChange, label, schema, previewColumns, onImport, isImporting,
}) {
  const [step, setStep] = useState('upload');
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const reset = () => { setStep('upload'); setRows([]); setErrors([]); setLoading(false); };
  const handleClose = (val) => { if (!val) reset(); onOpenChange(val); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setErrors([]);

    try {
      const ext = file.name.split('.').pop().toLowerCase();

      if (ext === 'csv') {
        // Lazy-load Papa Parse
        const Papa = (await import('https://cdn.jsdelivr.net/npm/papaparse@5/papaparse.min.js')).default
          ?? window.Papa;
        await new Promise((resolve) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (result) => {
              if (result.errors.length) {
                setErrors(result.errors.map((er) => er.message));
              } else {
                const data = result.data.map((row) => {
                  // Normalise keys to match schema property names
                  const out = {};
                  for (const [k, v] of Object.entries(row)) {
                    out[k.trim().toLowerCase().replace(/\s+/g, '_')] = v;
                  }
                  return out;
                });
                setRows(data);
                setStep('preview');
              }
              resolve();
            },
          });
        });
      } else if (ext === 'xlsx' || ext === 'xls') {
        const XLSX = await import('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js')
          .then(() => window.XLSX);
        const ab = await file.arrayBuffer();
        const wb = XLSX.read(ab, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!data.length) { setErrors(['Nenhum dado encontrado na planilha.']); }
        else { setRows(data); setStep('preview'); }
      } else {
        setErrors(['Formato não suportado. Use CSV, XLSX ou XLS.']);
      }
    } catch (err) {
      setErrors([err.message ?? 'Erro ao processar o arquivo.']);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleConfirm = async () => { await onImport(rows); setStep('done'); };
  const removeRow = (idx) => setRows((prev) => prev.filter((_, i) => i !== idx));

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            Importar {label} em Lote
          </DialogTitle>
        </DialogHeader>

        {step === 'upload' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-10">
            <div
              className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all w-full"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-700 font-medium text-lg">Clique ou arraste o arquivo aqui</p>
              <p className="text-slate-400 text-sm mt-1">Suporta CSV, XLSX ou XLS</p>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFile} />
            </div>
            {loading && (
              <div className="flex items-center gap-3 text-indigo-600 font-medium">
                <Loader2 className="w-5 h-5 animate-spin" /> Processando arquivo…
              </div>
            )}
            {errors.length > 0 && (
              <div className="w-full bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-700">{errors.map((er, i) => <p key={i}>{er}</p>)}</div>
              </div>
            )}
            <div className="text-xs text-slate-400 text-center">
              <p className="font-medium text-slate-500 mb-1">Colunas esperadas:</p>
              <p>{previewColumns.join(', ')}</p>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <>
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-indigo-100 text-indigo-700 border-0 text-sm">{rows.length} registro(s)</Badge>
              <Button variant="outline" size="sm" onClick={reset}>Trocar arquivo</Button>
            </div>
            <div className="flex-1 overflow-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr>
                    {previewColumns.map((col) => (
                      <th key={col} className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{col}</th>
                    ))}
                    <th className="px-3 py-2 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      {previewColumns.map((col) => (
                        <td key={col} className="px-3 py-2 text-slate-700 max-w-[180px] truncate">{String(row[col] ?? '—')}</td>
                      ))}
                      <td className="px-3 py-2">
                        <button onClick={() => removeRow(idx)} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {step === 'done' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-12">
            <CheckCircle className="w-16 h-16 text-emerald-500" />
            <p className="text-xl font-bold text-slate-800">Importação concluída!</p>
            <p className="text-slate-500">{rows.length} registro(s) importado(s) com sucesso.</p>
          </div>
        )}

        <DialogFooter className="mt-4">
          {step === 'upload' && <Button variant="outline" onClick={() => handleClose(false)}>Cancelar</Button>}
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={() => handleClose(false)}>Cancelar</Button>
              <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleConfirm} disabled={isImporting || rows.length === 0}>
                {isImporting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Importando…</> : `Confirmar e Importar ${rows.length} registro(s)`}
              </Button>
            </>
          )}
          {step === 'done' && <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => handleClose(false)}>Fechar</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
