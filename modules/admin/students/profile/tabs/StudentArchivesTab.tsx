import React from 'react';
import { Clock, FileText } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { isImageMimeOrName } from '@/utils/image-optimizer';

interface StudentArchivesTabProps {
  documents?: any[];
  onDownload: (doc: any) => void;
}

export default function StudentArchivesTab({ documents, onDownload }: StudentArchivesTabProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 lg:p-12 shadow-sm space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
            <FileText size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Identity & Archives</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Verification Documents</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documents && documents.length > 0 ? (
          documents.map((doc: any) => {
            const isImg = isImageMimeOrName(doc.mimeType || doc.fileName);
            return (
              <div key={doc.id} className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex items-center justify-between group hover:border-primary/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm text-slate-400 group-hover:text-primary transition-colors overflow-hidden">
                    {isImg && (doc.thumbnailUrl || doc.fileUrl) ? (
                      <OptimizedImage
                        src={doc.thumbnailUrl || doc.fileUrl}
                        alt={doc.fileName || 'Document preview'}
                        thumbnail
                        width={40}
                        height={40}
                        className="size-8 rounded-lg object-cover"
                        fallback={<FileText size={20} />}
                      />
                    ) : (
                      <FileText size={20} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900 dark:text-white leading-none mb-1">{doc.fileName}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{doc.documentType}</p>
                  </div>
                </div>
                <button
                  onClick={() => onDownload(doc)}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 text-slate-400 hover:text-primary hover:shadow-lg transition-all border border-slate-200 dark:border-slate-800"
                >
                  <Clock size={16} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 p-16 text-center border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] space-y-4">
            <FileText size={48} className="mx-auto text-slate-200" />
            <div className="space-y-1">
              <p className="text-sm font-black text-slate-800 dark:text-slate-200">No Documents Found</p>
              <p className="text-xs font-bold text-slate-400 italic">This student record has no associated digital identity assets.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
