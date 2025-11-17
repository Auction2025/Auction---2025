
import React, { useContext, useState, useEffect } from 'react';
import { AuctionContext } from '../context/AuctionContext';
import { Player } from '../types';
import Modal from './Modal';

const SpinWheeler: React.FC = () => {
  const { setup, teams, availablePlayers, sellPlayer } = useContext(AuctionContext);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [soldModalOpen, setSoldModalOpen] = useState(false);
  const [purchaseTeam, setPurchaseTeam] = useState<string>('');
  const [purchasePrice, setPurchasePrice] = useState<number>(0);

  const players = availablePlayers;
  const segmentAngle = players.length > 0 ? 360 / players.length : 0;
  
  useEffect(() => {
    if (teams.length > 0) {
      setPurchaseTeam(teams[0].id);
    }
  }, [teams]);

  const handleSpin = () => {
    if (isSpinning || players.length === 0) return;
    setIsSpinning(true);

    const randomIndex = Math.floor(Math.random() * players.length);
    const targetPlayer = players[randomIndex];
    
    // Calculate rotation: 5 full spins + stop at the target segment
    const targetRotation = (360 * 5) - (randomIndex * segmentAngle) - (segmentAngle / 2);
    
    setRotation(targetRotation + rotation);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedPlayer(targetPlayer);
      setSoldModalOpen(true);
      setPurchasePrice(0);
      if (teams.length > 0) {
        setPurchaseTeam(teams[0].id);
      }
    }, 5000); // Corresponds to transition duration
  };

  const handleSell = () => {
    if (!selectedPlayer || !purchaseTeam || purchasePrice <= 0) return;
    const team = teams.find(t => t.id === purchaseTeam);
    if(team && team.fund < purchasePrice) {
        alert("Team does not have enough funds!");
        return;
    }
    sellPlayer(selectedPlayer, purchaseTeam, purchasePrice);
    setSoldModalOpen(false);
    setSelectedPlayer(null);
  };
  
  if (!setup || teams.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-800 rounded-lg">
        <h3 className="text-2xl font-bold text-yellow-400">Setup Required</h3>
        <p className="mt-2 text-gray-300">Please complete the auction and team setup before starting the auction.</p>
      </div>
    );
  }
  
  if (players.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-800 rounded-lg">
        <h3 className="text-2xl font-bold text-green-400">Auction Complete!</h3>
        <p className="mt-2 text-gray-300">All players have been sold. Check the reports section for details.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fade-in">
      <h2 className="text-3xl font-bold mb-8 font-orbitron text-indigo-400">SPIN TO SELECT PLAYER</h2>
      <div className="relative w-96 h-96 md:w-[500px] md:h-[500px] flex items-center justify-center">
        {/* Arrow */}
        <div style={{ clipPath: 'polygon(50% 0, 0 50%, 100% 50%)' }} className="absolute w-12 h-12 bg-red-500 top-[-20px] z-20 transform -translate-y-1/2 rotate-180" />

        <div
          className="relative w-full h-full rounded-full border-8 border-indigo-500 shadow-2xl"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 5s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
        >
          {players.map((player, index) => {
            const rotate = index * segmentAngle;
            return (
              <div
                key={player.id}
                className="absolute top-0 left-0 w-full h-full"
                style={{ transform: `rotate(${rotate}deg)` }}
              >
                <div 
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1/2 origin-bottom ${index % 2 === 0 ? 'bg-gray-600' : 'bg-gray-500'}`}
                  style={{
                    clipPath: `polygon(50% 50%, 0 0, 100% 0)`,
                    transform: `rotate(${segmentAngle}deg) skewY(${90-segmentAngle}deg) scaleY(2) translate(0, -25%)`,
                    width: `${2 * Math.PI * 250 / players.length}px` // arc length approximation
                  }}
                 />
                <div
                  className="absolute top-10 left-1/2 -translate-x-1/2 text-white font-bold text-xl font-orbitron"
                  style={{ transform: `rotate(${-rotate}deg)` }}
                >
                  {player.id}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className="absolute w-24 h-24 md:w-32 md:h-32 bg-indigo-700 rounded-full text-white font-bold text-2xl z-10 border-4 border-indigo-400 hover:bg-indigo-600 transition disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          SPIN
        </button>
      </div>
      
      {soldModalOpen && selectedPlayer && (
        <Modal isOpen={soldModalOpen} onClose={() => setSoldModalOpen(false)} title={`Player Auction: #${selectedPlayer.id}`}>
          <div className="flex flex-col items-center space-y-4">
            <img src={selectedPlayer.imageUrl} alt={`Player ${selectedPlayer.id}`} className="w-64 h-64 object-cover rounded-lg shadow-lg" />
            <div className="w-full space-y-4">
              <div>
                <label className="block text-gray-300">Assign to Team:</label>
                <select value={purchaseTeam} onChange={(e) => setPurchaseTeam(e.target.value)} className="w-full p-2 bg-gray-700 rounded mt-1">
                  {teams.map(team => <option key={team.id} value={team.id}>{team.name} (Fund: {team.fund.toLocaleString()})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-gray-300">Purchase Price (LKR):</label>
                <input type="number" value={purchasePrice} onChange={e => setPurchasePrice(Number(e.target.value))} className="w-full p-2 bg-gray-700 rounded mt-1" />
              </div>
            </div>
            <button onClick={handleSell} className="w-full p-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition">
              Sell Player
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SpinWheeler;
