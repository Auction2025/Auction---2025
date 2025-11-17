
import React, { useState, useContext } from 'react';
import { AuctionContext } from '../context/AuctionContext';
import { Team } from '../types';
import { PlusIcon, TrashIcon } from './icons';
import Modal from './Modal';

const SetupAuction: React.FC = () => {
  const { setup, teams, updateSetup, resetAuction, addTeam, removeTeam, updateTeam } = useContext(AuctionContext);
  const [isFormVisible, setIsFormVisible] = useState(!setup);
  
  const [trophyName, setTrophyName] = useState(setup?.trophyName || '');
  const [totalPlayers, setTotalPlayers] = useState(setup?.totalPlayers || 50);
  const [initialFund, setInitialFund] = useState(setup?.initialFund || 100000);
  const [localTeams, setLocalTeams] = useState<Team[]>(teams.length > 0 ? teams : [{ id: Date.now().toString(), name: 'Team 1', fund: initialFund, players: [] }]);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleTeamNameChange = (id: string, name: string) => {
    setLocalTeams(currentTeams => currentTeams.map(team => team.id === id ? { ...team, name } : team));
  };

  const handleAddTeam = () => {
    setLocalTeams(currentTeams => [...currentTeams, { id: Date.now().toString(), name: `Team ${currentTeams.length + 1}`, fund: initialFund, players: [] }]);
  };

  const handleRemoveTeam = (id: string) => {
    setLocalTeams(currentTeams => currentTeams.filter(team => team.id !== id));
  };
  
  const handleFundChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFund = Number(e.target.value);
    setInitialFund(newFund);
    setLocalTeams(currentTeams => currentTeams.map(team => ({...team, fund: newFund})));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTeams = localTeams.map(t => ({...t, fund: initialFund}));
    updateSetup({ trophyName, totalPlayers, initialFund }, finalTeams);
    setIsFormVisible(false);
  };

  const handleReset = () => {
    resetAuction();
    setIsFormVisible(true);
    setTrophyName('');
    setTotalPlayers(50);
    setInitialFund(100000);
    setLocalTeams([{ id: Date.now().toString(), name: 'Team 1', fund: 100000, players: [] }]);
    setIsResetModalOpen(false);
  };

  if (!isFormVisible && setup) {
    return (
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 font-orbitron text-indigo-400">Auction Setup Complete</h2>
        <div className="space-y-4 text-lg">
          <p><strong className="text-gray-400">Trophy Name:</strong> {setup.trophyName}</p>
          <p><strong className="text-gray-400">Total Players:</strong> {setup.totalPlayers}</p>
          <p><strong className="text-gray-400">Initial Team Fund:</strong> LKR {setup.initialFund.toLocaleString()}</p>
          <div>
            <strong className="text-gray-400">Teams:</strong>
            <ul className="list-disc list-inside ml-4 mt-2">
              {teams.map(team => <li key={team.id}>{team.name}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-8 flex space-x-4">
          <button onClick={() => setIsFormVisible(true)} className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all">Edit Setup</button>
          <button onClick={() => setIsResetModalOpen(true)} className="px-6 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition-all">Reset Setup</button>
        </div>
        <Modal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          title="Confirm Reset"
        >
          <p className="text-gray-300">Are you sure you want to reset the entire auction? This will delete all setup, team, and player data.</p>
          <div className="mt-6 flex justify-end space-x-4">
            <button onClick={() => setIsResetModalOpen(false)} className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500">Cancel</button>
            <button onClick={handleReset} className="px-4 py-2 bg-red-600 rounded hover:bg-red-500">Confirm Reset</button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 font-orbitron text-indigo-400">Setup Auction</h2>
      <form onSubmit={handleSubmit} className="bg-gray-800 p-8 rounded-lg shadow-lg space-y-6">
        <div>
          <label className="block text-gray-300 font-medium mb-2">Name of Trophy</label>
          <input type="text" value={trophyName} onChange={e => setTrophyName(e.target.value)} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <div>
          <label className="block text-gray-300 font-medium mb-2">Total Players</label>
          <input type="number" value={totalPlayers} onChange={e => setTotalPlayers(Number(e.target.value))} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <div>
          <label className="block text-gray-300 font-medium mb-2">Team Fund Value (LKR)</label>
          <input type="number" value={initialFund} onChange={handleFundChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 transition" />
        </div>

        <div>
          <label className="block text-gray-300 font-medium mb-2">Teams</label>
          <div className="space-y-3">
            {localTeams.map((team, index) => (
              <div key={team.id} className="flex items-center space-x-3">
                <input type="text" value={team.name} onChange={e => handleTeamNameChange(team.id, e.target.value)} className="flex-grow p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 transition" />
                {localTeams.length > 1 && (
                  <button type="button" onClick={() => handleRemoveTeam(team.id)} className="p-2 bg-red-600 rounded-full hover:bg-red-700 transition"><TrashIcon /></button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={handleAddTeam} className="mt-4 flex items-center space-x-2 px-4 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition">
            <PlusIcon />
            <span>Add Team</span>
          </button>
        </div>
        
        <div className="flex justify-end pt-4">
          <button type="submit" className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105">Submit Setup</button>
        </div>
      </form>
    </div>
  );
};

export default SetupAuction;
