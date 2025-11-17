
import React, { useContext } from 'react';
import { AuctionContext } from '../context/AuctionContext';

const Reports: React.FC = () => {
  const { teams, setup } = useContext(AuctionContext);
  
  if (!setup) {
    return (
      <div className="text-center p-8 bg-gray-800 rounded-lg">
        <h3 className="text-2xl font-bold text-yellow-400">Setup Required</h3>
        <p className="mt-2 text-gray-300">Please complete the auction setup to view reports.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 font-orbitron text-indigo-400">Auction Reports</h2>
      <div className="space-y-8">
        {teams.map(team => (
          <div key={team.id} className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-indigo-400">{team.name}</h3>
              <div className="text-right">
                <p className="text-gray-400">Remaining Fund</p>
                <p className="text-2xl font-semibold text-green-400">LKR {team.fund.toLocaleString()}</p>
              </div>
            </div>
            
            <h4 className="text-lg font-semibold text-gray-300 mt-6 mb-4 border-b border-gray-700 pb-2">Players Bought ({team.players.length})</h4>
            {team.players.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
                {team.players.map(player => (
                    <div key={player.id} className="aspect-square bg-gray-700 rounded-lg flex flex-col items-center justify-center p-2 relative overflow-hidden">
                    <img src={player.imageUrl} alt={`Player ${player.id}`} className="w-full h-full object-cover rounded-md" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-center py-1">
                        <span className="text-sm font-bold">{player.id}</span>
                    </div>
                    </div>
                ))}
                </div>
            ) : (
                <p className="text-gray-500">No players bought yet.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;
