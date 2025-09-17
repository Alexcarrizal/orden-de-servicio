import React, { useState, useMemo } from 'react';
import { AdvanceNoteWithClient } from '../../types';
import { Card } from '../common/Card';
import { MagnifyingGlassIcon, PlusCircleIcon, PencilIcon, CurrencyDollarIcon } from '../common/Icons';

interface AdvanceNoteListProps {
  notes: AdvanceNoteWithClient[];
  onSelectNote: (id: string) => void;
  onNewNote: () => void;
}

const NoteRow: React.FC<{ note: AdvanceNoteWithClient; onSelectNote: (id: string) => void }> = ({ note, onSelectNote }) => {
    return (
        <tr className="bg-white border-b dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{note.id}</td>
            <td className="px-6 py-4">{note.client.name}</td>
            <td className="px-6 py-4 hidden md:table-cell">{note.concept}</td>
            <td className="px-6 py-4 hidden lg:table-cell">{new Date(note.date).toLocaleDateString('es-MX')}</td>
            <td className="px-6 py-4 font-mono text-right text-green-600 dark:text-green-400">{note.advanceAmount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
            <td className="px-6 py-4 font-mono text-right text-red-600 dark:text-red-400">{(note.totalAmount - note.advanceAmount).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
            <td className="px-6 py-4 text-right">
                <button
                    onClick={() => onSelectNote(note.id)}
                    className="font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                >
                    <PencilIcon className="h-4 w-4 mr-1" /> Ver / Imprimir
                </button>
            </td>
        </tr>
    );
};

export const AdvanceNoteList: React.FC<AdvanceNoteListProps> = ({ notes, onSelectNote, onNewNote }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredNotes = useMemo(() => {
    return notes.filter(note =>
      note.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.concept.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [notes, searchTerm]);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
            <CurrencyDollarIcon className="h-7 w-7 mr-3 text-blue-600 dark:text-blue-400" />
            Notas de Anticipo
        </h1>
        <button
            onClick={onNewNote}
            className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
        >
            <PlusCircleIcon className="h-5 w-5 mr-2" />
            Nueva Nota de Anticipo
        </button>
      </div>
      
      <Card>
          <div className="w-full md:w-1/2 lg:w-2/3">
            <label htmlFor="search-notes" className="sr-only">Buscar</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                 <MagnifyingGlassIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              </div>
              <input
                type="text"
                id="search-notes"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                placeholder="Buscar por N° Nota, Cliente, Concepto..."
              />
            </div>
          </div>
      </Card>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg dark:border dark:border-slate-700">
        <table className="w-full text-sm text-left rtl:text-right text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-3">N° Nota</th>
              <th scope="col" className="px-6 py-3">Cliente</th>
              <th scope="col" className="px-6 py-3 hidden md:table-cell">Concepto</th>
              <th scope="col" className="px-6 py-3 hidden lg:table-cell">Fecha</th>
              <th scope="col" className="px-6 py-3 text-right">Anticipo</th>
              <th scope="col" className="px-6 py-3 text-right">Saldo</th>
              <th scope="col" className="px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {filteredNotes.length > 0 ? (
                filteredNotes.map(note => <NoteRow key={note.id} note={note} onSelectNote={onSelectNote} />)
            ) : (
                <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-500 dark:text-slate-400">
                        No se encontraron notas de anticipo.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};