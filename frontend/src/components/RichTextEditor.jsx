// src/components/RichTextEditor.jsx
import React, { useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';

// --- KOMPONEN MODAL BARU ---
// Komponen ini akan muncul sebagai popup untuk memasukkan URL
const AddImageModal = ({ isOpen, onClose, onConfirm }) => {
  const [url, setUrl] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleConfirm = () => {
    onConfirm(url);
    setUrl(''); // Kosongkan input setelah konfirmasi
  };

  return (
    <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content bg-dark text-white">
          <div className="modal-header">
            <h5 className="modal-title">Sisipkan Gambar dari URL</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <label htmlFor="imageUrlInput" className="form-label">URL Gambar</label>
            <input
              type="text"
              className="form-control"
              id="imageUrlInput"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button>
            <button type="button" className="btn btn-primary" onClick={handleConfirm}>Simpan Gambar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Toolbar untuk editor ---
const MenuBar = ({ editor, onAddImageClick }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="btn-toolbar mb-2" role="toolbar" style={{ flexWrap: 'wrap' }}>
      <div className="btn-group me-2 mb-2" role="group">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('bold') ? 'active' : ''}`}><b>B</b></button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('italic') ? 'active' : ''}`}><i>I</i></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('strike') ? 'active' : ''}`}><del>S</del></button>
      </div>
      <div className="btn-group me-2 mb-2" role="group">
        <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('paragraph') ? 'active' : ''}`}>P</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('heading', { level: 2 }) ? 'active' : ''}`}>H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={`btn btn-sm btn-outline-secondary ${editor.isActive('heading', { level: 3 }) ? 'active' : ''}`}>H3</button>
      </div>
      <div className="btn-group me-2 mb-2" role="group">
        {/* Tombol ini sekarang akan membuka modal */}
        <button type="button" onClick={onAddImageClick} className="btn btn-sm btn-outline-secondary" title="Sisipkan Gambar dari URL">
          <i className="bi bi-image"></i>
        </button>
      </div>
    </div>
  );
};

// --- Komponen Editor Utama ---
const RichTextEditor = ({ content, onContentChange }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        HTMLAttributes: {
          class: 'img-fluid rounded my-3',
        },
      })
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onContentChange(editor.getHTML());
    },
  });

  // Fungsi yang dipanggil saat modal dikonfirmasi
  const handleAddImage = useCallback((url) => {
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    setIsModalOpen(false); // Tutup modal
  }, [editor]);

  return (
    <div className="border rounded p-2">
      <MenuBar editor={editor} onAddImageClick={() => setIsModalOpen(true)} />
      <EditorContent editor={editor} style={{ minHeight: '250px' }} />
      <AddImageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAddImage}
      />
    </div>
  );
};

export default RichTextEditor;
