import React, { useState } from 'react';
import { FileCode2, FileJson, FileType2, FileText, ChevronRight, ChevronDown, Folder, FolderOpen, Plus, FolderPlus, FilePlus } from 'lucide-react';

const FileExplorer = ({ files, setFiles, onOpenFile, activeFile }) => {
  const [addingTo, setAddingTo] = useState(null); // path of folder to add to
  const [newItemType, setNewItemType] = useState(null); // 'file' | 'folder'
  const [newItemName, setNewItemName] = useState('');
  const [dragOverPath, setDragOverPath] = useState(null);

  // files is a flat array: [{ path: 'index.html', type: 'file', content: '...', isOpen: false }, ...]

  // Helper to construct a nested folder tree
  const buildTree = () => {
    const root = { path: '', name: 'root', type: 'folder', children: [], isOpen: true };
    
    // Sort so folders come first, then alphabetically
    const sorted = [...files].sort((a, b) => {
      if (a.type === b.type) return a.path.localeCompare(b.path);
      return a.type === 'folder' ? -1 : 1;
    });

    const addNodes = (nodes, parentPath) => {
      const items = sorted.filter(f => {
        const parts = f.path.split('/');
        const isImmediateChild = f.path.startsWith(parentPath ? parentPath + '/' : '') && 
          f.path.split('/').length === (parentPath ? parentPath.split('/').length + 1 : 1);
        return isImmediateChild;
      });

      return items.map(item => ({
        ...item,
        name: item.path.split('/').pop(),
        children: item.type === 'folder' ? addNodes(sorted, item.path) : []
      }));
    };

    root.children = addNodes(sorted, '');
    return root.children;
  };

  const toggleFolder = (path) => {
    setFiles(files.map(f => f.path === path ? { ...f, isOpen: !f.isOpen } : f));
  };

  const commitNewItem = () => {
    if (!newItemName.trim()) {
      setAddingTo(null);
      setNewItemType(null);
      return;
    }
    
    let basePath = addingTo ? addingTo + '/' + newItemName : newItemName;
    
    if (files.some(f => f.path === basePath)) {
      alert("File or folder already exists!");
      return;
    }

    if (newItemType === 'file') {
      const ext = basePath.split('.').pop();
      const lang = ext === 'js' ? 'javascript' : ext === 'css' ? 'css' : 'html';
      const newFile = { path: basePath, type: 'file', language: lang, content: '' };
      setFiles([...files, newFile]);
      onOpenFile(basePath);
    } else {
      setFiles([...files, { path: basePath, type: 'folder', isOpen: true }]);
    }
    
    setAddingTo(null);
    setNewItemType(null);
    setNewItemName('');
  };

  const handleDragStart = (e, path) => {
    e.stopPropagation();
    e.dataTransfer.setData('text/plain', path);
  };

  const handleDragOver = (e, nodePath) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragOverPath !== nodePath) {
      setDragOverPath(nodePath);
    }
  };

  const handleDragLeave = (e) => {
    e.stopPropagation();
    setDragOverPath(null);
  };

  const handleDrop = (e, targetFolderPath) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverPath(null);
    const sourcePath = e.dataTransfer.getData('text/plain');
    if (!sourcePath || sourcePath === targetFolderPath) return;

    if (targetFolderPath.startsWith(sourcePath + '/') || targetFolderPath === sourcePath) return;

    const fileName = sourcePath.split('/').pop();
    const newPath = targetFolderPath === '' ? fileName : `${targetFolderPath}/${fileName}`;

    if (sourcePath === newPath) return;

    if (files.some(f => f.path === newPath)) {
      alert("A file or folder with that name already exists in the destination.");
      return;
    }

    const newFiles = files.map(f => {
      if (f.path === sourcePath) {
        return { ...f, path: newPath }; 
      }
      if (f.path.startsWith(sourcePath + '/')) {
        return { ...f, path: f.path.replace(sourcePath + '/', newPath + '/') };
      }
      return f;
    });

    setFiles(newFiles);
  };

  const startAdd = (type, path = '') => {
    setAddingTo(path);
    setNewItemType(type);
    setNewItemName('');
  };

  const getFileIcon = (filename) => {
    if (filename.endsWith('.js')) return <FileJson size={14} className="text-yellow-400 min-w-[14px]" />;
    if (filename.endsWith('.css')) return <FileType2 size={14} className="text-blue-400 min-w-[14px]" />;
    if (filename.endsWith('.html')) return <FileCode2 size={14} className="text-orange-400 min-w-[14px]" />;
    return <FileText size={14} className="text-gray-400 min-w-[14px]" />;
  };

  const renderTree = (nodes, level = 0) => {
    return nodes.map(node => {
      const isSelected = activeFile === node.path;
      const isAddingHere = addingTo === node.path;
      
      return (
        <div key={node.path}>
          <div 
            draggable={true}
            onDragStart={(e) => handleDragStart(e, node.path)}
            onDragOver={(e) => node.type === 'folder' ? handleDragOver(e, node.path) : null}
            onDragLeave={handleDragLeave}
            onDrop={(e) => node.type === 'folder' ? handleDrop(e, node.path) : null}
            onClick={() => node.type === 'folder' ? toggleFolder(node.path) : onOpenFile(node.path)}
            className={`group flex items-center justify-between cursor-pointer text-[13px] py-1 transition-colors ${isSelected ? 'bg-[#37373d] text-white' : dragOverPath === node.path ? 'bg-blue-900/30 text-blue-200' : 'text-gray-400 hover:bg-[#2a2d2e]'}`}
            style={{ paddingLeft: `${level * 12 + 12}px`, paddingRight: '8px' }}
          >
            <div className="flex items-center gap-1.5 overflow-hidden">
              {node.type === 'folder' ? (
                node.isOpen ? <ChevronDown size={14} className="min-w-[14px]" /> : <ChevronRight size={14} className="min-w-[14px]" />
              ) : null}
              {node.type === 'folder' ? (
                node.isOpen ? <FolderOpen size={14} className="text-blue-300 min-w-[14px]" /> : <Folder size={14} className="text-blue-300 min-w-[14px]" />
              ) : getFileIcon(node.name)}
              <span className="truncate">{node.name}</span>
            </div>
            
            {/* Actions for Folders on Hover */}
            {node.type === 'folder' && (
              <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e) => { e.stopPropagation(); startAdd('file', node.path); node.isOpen = true; }} className="p-0.5 hover:bg-gray-600 rounded">
                  <FilePlus size={13} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); startAdd('folder', node.path); node.isOpen = true; }} className="p-0.5 hover:bg-gray-600 rounded ml-0.5">
                  <FolderPlus size={13} />
                </button>
              </div>
            )}
          </div>
          
          {/* New Input Field below the folder if adding */}
          {node.type === 'folder' && node.isOpen && isAddingHere && (
            <div className="flex items-center gap-1.5 py-1" style={{ paddingLeft: `${(level + 1) * 12 + 28}px`, paddingRight: '8px' }}>
              {newItemType === 'folder' ? <Folder size={14} className="text-blue-300 min-w-[14px]" /> : <FileText size={14} className="text-gray-300 min-w-[14px]" />}
              <input 
                autoFocus
                className="w-full bg-[#1e1e1e] text-gray-300 text-xs px-1 border border-blue-500 rounded outline-none"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitNewItem()}
                onBlur={() => setAddingTo(null)}
              />
            </div>
          )}

          {node.type === 'folder' && node.isOpen && renderTree(node.children, level + 1)}
        </div>
      );
    });
  };

  const tree = buildTree();

  return (
    <div 
      className="flex-1 overflow-auto py-2"
      onDragOver={(e) => handleDragOver(e, '')}
      onDragLeave={handleDragLeave}
      onDrop={(e) => handleDrop(e, '')}
    >
      {/* Root actions */}
      <div className="flex items-center justify-between px-3 text-xs font-bold text-gray-400 tracking-wider mb-2 group">
        <span className="flex items-center gap-1"><FolderOpen size={14}/> WORKSPACE</span>
        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
           <button onClick={() => startAdd('file')} title="New File" className="p-1 hover:bg-gray-700 rounded"><FilePlus size={14}/></button>
           <button onClick={() => startAdd('folder')} title="New Folder" className="p-1 hover:bg-gray-700 rounded"><FolderPlus size={14}/></button>
        </div>
      </div>
      
      {/* Root new item input */}
      {addingTo === '' && (
        <div className="flex items-center gap-1.5 px-4 py-1">
          {newItemType === 'folder' ? <Folder size={14} className="text-blue-300 min-w-[14px]" /> : <FileText size={14} className="text-gray-300 min-w-[14px]" />}
          <input 
            autoFocus
            className="w-full bg-[#1e1e1e] text-gray-300 text-xs px-1 border border-blue-500 rounded outline-none"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && commitNewItem()}
            onBlur={() => setAddingTo(null)}
          />
        </div>
      )}

      {renderTree(tree, 0)}
    </div>
  );
};

export default FileExplorer;
