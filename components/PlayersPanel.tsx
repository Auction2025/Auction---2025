import React, { useContext, useState, useRef } from 'react';
import { AuctionContext } from '../context/AuctionContext';
import { Player } from '../types';
import Modal from './Modal';
import { TrashIcon, PlusIcon } from './icons';

const PlayersPanel: React.FC = () => {
  const { availablePlayers, addPlayer, removePlayer, setup } = useContext(AuctionContext);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setError('');

    let addedCount = 0;
    // FIX: Replaced for...of loop with forEach and an explicit File type to resolve type inference issues.
    Array.from(files).forEach((file: File) => {
      const fileName = file.name.split('.')[0];
      const playerNumber = parseInt(fileName, 10);

      if (isNaN(playerNumber)) {
        setError(prev => prev + `Skipping ${file.name}: not a valid number. `);
        return;
      }
      
      const imageUrl = URL.createObjectURL(file);
      const newPlayer: Player = { id: playerNumber, imageUrl };

      if (!addPlayer(newPlayer)) {
         URL.revokeObjectURL(imageUrl); // clean up if player not added
         setError(prev => prev + `Player number ${playerNumber} already exists. `);
      } else {
        addedCount++;
      }
    });

    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  if (!setup) {
    return (
      <div className="text-center p-8 bg-gray-800 rounded-lg">
        <h3 className="text-2xl font-bold text-yellow-400">Setup Required</h3>
        <p className="mt-2 text-gray-300">Please complete the auction setup before adding players.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 font-orbitron text-indigo-400">Players Panel</h2>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-6">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          ref={fileInputRef}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-transform transform hover:scale-105"
        >
          <PlusIcon />
          <span>Add Players From PC</span>
        </button>
        {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-4">
        {availablePlayers.map(player => (
          <div key={player.id} className="group relative aspect-square bg-gray-700 rounded-lg flex items-center justify-center cursor-pointer hover:bg-indigo-500 transition-all duration-200" onClick={() => setSelectedPlayer(player)}>
            <span className="text-2xl font-bold font-orbitron">{player.id}</span>
            <button onClick={(e) => { e.stopPropagation(); removePlayer(player.id); }} className="absolute -top-2 -right-2 p-1.5 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      
      {availablePlayers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
              <p>No players added yet.</p>
              <p>Click "Add Players" to start building your roster.</p>
          </div>
      )}

      {selectedPlayer && (
        <Modal isOpen={!!selectedPlayer} onClose={() => setSelectedPlayer(null)} title={`Player #${selectedPlayer.id}`}>
            <div className="flex flex-col items-center">
              <img src={selectedPlayer.imageUrl} alt={`Player ${selectedPlayer.id}`} className="max-w-full h-auto max-h-96 rounded-lg shadow-lg" />
              <p className="mt-4 text-4xl font-bold font-orbitron text-indigo-400">{selectedPlayer.id}</p>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default PlayersPanel;