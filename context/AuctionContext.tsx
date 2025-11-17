
import React, { createContext, useState, ReactNode, useCallback } from 'react';
import { Player, Team, AuctionSetup } from '../types';

interface AuctionContextType {
  isLoggedIn: boolean;
  login: (user: string, pass: string) => boolean;
  logout: () => void;
  
  setup: AuctionSetup | null;
  teams: Team[];
  availablePlayers: Player[];
  
  updateSetup: (setup: AuctionSetup, teams: Team[]) => void;
  resetAuction: () => void;
  addPlayer: (player: Player) => boolean;
  removePlayer: (playerId: number) => void;
  sellPlayer: (player: Player, teamId: string, price: number) => void;
  updateTeam: (teamId: string, newName: string) => void;
  addTeam: () => void;
  removeTeam: (teamId: string) => void;
}

export const AuctionContext = createContext<AuctionContextType>({} as AuctionContextType);

export const AuctionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [setup, setSetup] = useState<AuctionSetup | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);

  const login = (user: string, pass: string): boolean => {
    if (user === 'hafi12' && pass === 'hafi12') {
      setIsLoggedIn(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    resetAuction();
  };

  const updateSetup = (newSetup: AuctionSetup, newTeams: Team[]) => {
    setSetup(newSetup);
    setTeams(newTeams);
  };
  
  const resetAuction = () => {
    setSetup(null);
    setTeams([]);
    setAvailablePlayers([]);
  };

  const addPlayer = useCallback((player: Player) => {
    if (availablePlayers.some(p => p.id === player.id)) {
      return false; // Player with this ID already exists
    }
    const allPlayers = teams.flatMap(t => t.players);
    if(allPlayers.some(p => p.id === player.id)) {
        return false;
    }
    setAvailablePlayers(prev => [...prev, player].sort((a, b) => a.id - b.id));
    return true;
  }, [availablePlayers, teams]);

  const removePlayer = useCallback((playerId: number) => {
    setAvailablePlayers(prev => prev.filter(p => p.id !== playerId));
  }, []);

  const sellPlayer = useCallback((player: Player, teamId: string, price: number) => {
    setTeams(prevTeams => 
      prevTeams.map(team => {
        if (team.id === teamId) {
          return {
            ...team,
            fund: team.fund - price,
            players: [...team.players, player].sort((a,b) => a.id - b.id),
          };
        }
        return team;
      })
    );
    removePlayer(player.id);
  }, [removePlayer]);

  const addTeam = () => {
    setTeams(prev => [...prev, {id: Date.now().toString(), name: `Team ${prev.length + 1}`, fund: setup?.initialFund || 0, players: []}]);
  };

  const removeTeam = (teamId: string) => {
    setTeams(prev => prev.filter(t => t.id !== teamId));
  };
  
  const updateTeam = (teamId: string, newName: string) => {
    setTeams(prev => prev.map(t => t.id === teamId ? {...t, name: newName} : t));
  };

  const value = {
    isLoggedIn,
    login,
    logout,
    setup,
    teams,
    availablePlayers,
    updateSetup,
    resetAuction,
    addPlayer,
    removePlayer,
    sellPlayer,
    updateTeam,
    addTeam,
    removeTeam
  };

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
};
