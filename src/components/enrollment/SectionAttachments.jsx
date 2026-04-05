import React, { useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Upload, X, FileText } from 'lucide-react';
import {
  createStorageFileReference,
  deleteStorageFile,
  getStoredFileName,
  uploadStorageFile,
} from '@/lib/storageFiles';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const BUCKET = import.meta.env.VITE_STORAGE_BUCKET ?? 'project-wg-files';

export default function SectionAttachments({ attachments, onChange, errors }) {
  const fileRef = useRef();
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState('');

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    setUploadError('');
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) { setUploadError(`Tipo não permitido: ${file.name}`); continue; }
      if (file.size > MAX_SIZE) { setUploadError(`Arquivo muito grande: ${file.name}. Máx 5MB`); continue; }
      setUploading(true);
      try {
        const path = await uploadStorageFile({ file, folder: 'attachments', bucket: BUCKET });
        const nextAttachment = createStorageFileReference({
          path,
          fileName: file.name,
          bucket: BUCKET,
          description: '',
        });
        onChange([...attachments, nextAttachment]);
      } catch (err) { setUploadError(`Erro ao enviar ${file.name}: ${err.message}`); }
      finally { setUploading(false); }
    }
    e.target.value = '';
  };

  const updateDescription = (index, desc) => onChange(attachments.map((a, i) => i === index ? { ...a, description: desc } : a));
  const remove = async (index) => {
    const attachment = attachments[index];

    try {
      await deleteStorageFile(attachment, { bucket: BUCKET });
    } catch (error) {
      setUploadError(`Erro ao remover ${getStoredFileName(attachment)}: ${error.message}`);
      return;
    }

    onChange(attachments.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all" onClick={() => fileRef.current?.click()}>
        <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-slate-700">Clique para anexar documentos</p>
        <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG — máximo 5 MB</p>
        <input ref={fileRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileSelect} />
      </div>
      {uploading && <p className="text-sm text-indigo-600 animate-pulse">Enviando arquivo…</p>}
      {uploadError && <p className="text-sm text-red-500">{uploadError}</p>}
      {attachments.length > 0 && (
        <div className="space-y-3">
          {attachments.map((att, i) => (
            <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-indigo-600" /></div>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-sm font-medium text-slate-700 truncate">{getStoredFileName(att)}</p>
                <Input placeholder="Descrição do documento *" value={att.description || ''} onChange={(e) => updateDescription(i, e.target.value)} className={`text-sm ${errors?.[`attachment_${i}`] ? 'border-red-400' : ''}`} />
                {errors?.[`attachment_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`attachment_${i}`]}</p>}
              </div>
              <button type="button" onClick={() => void remove(i)} className="text-slate-400 hover:text-red-500 flex-shrink-0"><X className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
