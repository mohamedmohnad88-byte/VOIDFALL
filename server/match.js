const { v4: uuidv4 } = require('uuid');

class MatchManager {
    constructor(io) {
        this.io = io;
        this.players = {}; // id: PlayerData
        this.gameState = 'LOBBY'; // LOBBY, COUNTDOWN, PLAYING, GAMEOVER
        this.teams = {
            blue: { score: 0, players: new Set() },
            red: { score: 0, players: new Set() }
        };
        this.countdown = null;
        this.config = {
            maxPlayers: 10,
            tdmScoreLimit: 50,
            classicRoundTime: 120,
            countdownDuration: 5
        };
    }

    addPlayer(socket, data) {
        const playerId = socket.id;
        const team = this.assignTeam();
        
        this.players[playerId] = {
            id: playerId,
            name: data.name || `Player_${playerId.substr(0, 4)}`,
            team: team,
            character: data.character || 'mercenary',
            pos: { x: 0, y: 1, z: 0 },
            rot: { x: 0, y: 0, z: 0 },
            health: 100,
            isAlive: false,
            kills: 0,
            deaths: 0
        };

        this.teams[team].players.add(playerId);
        this.updateLobbyUI();
        this.notifyPlayerJoined(playerId);
    }

    assignTeam() {
        const blueSize = this.teams.blue.players.size;
        const redSize = this.teams.red.players.size;
        return blueSize <= redSize ? 'blue' : 'red';
    }

    removePlayer(playerId) {
        const player = this.players[playerId];
        if (!player) return;

        this.teams[player.team].players.delete(playerId);
        delete this.players[playerId];
        this.updateLobbyUI();
        this.notifyPlayerLeft(playerId);
    }

    startMatch(socket) {
        if (this.gameState !== 'LOBBY' || Object.keys(this.players).length < 1) return;
        if (socket.id !== Object.keys(this.players)[0]) return; // Only host can start

        clearTimeout(this.countdown);
        this.gameState = 'COUNTDOWN';
        this.broadcast({ type: 'COUNTDOWN_START', duration: this.config.countdownDuration });

        this.countdown = setTimeout(() => {
            this.gameState = 'PLAYING';
            this.resetRound();
            this.broadcast({ type: 'MATCH_START' });
        }, this.config.countdownDuration * 1000);
    }

    resetRound() {
        // Reset player states and spawn positions
        Object.values(this.players).forEach(player => {
            player.health = 100;
            player.isAlive = true;
            // Set team-specific spawn position
            player.pos = player.team === 'blue' ? { x: -20, y: 1, z: 0 } : { x: 20, y: 1, z: 0 };
        });
        this.broadcastPlayerStates();
    }

    handleDamage(attackerId, targetId, damage) {
        if (this.gameState !== 'PLAYING') return;
        const attacker = this.players[attackerId];
        const target = this.players[targetId];
        if (!attacker || !target || attacker.team === target.team) return;

        target.health -= damage;
        if (target.health <= 0) {
            target.health = 0;
            target.isAlive = false;
            attacker.kills++;
            target.deaths++;
            this.teams[attacker.team].score++;
            this.checkWinCondition();
        }
        this.broadcastPlayerStates();
    }

    checkWinCondition() {
        // Implement win logic based on score or time
    }

    broadcastPlayerStates() {
        const stateSnapshot = Object.values(this.players).map(({ id, pos, rot, health, isAlive, team }) => ({
            id, pos, rot, health, isAlive, team
        }));
        this.io.emit('STATE_UPDATE', stateSnapshot);
    }

    updateLobbyUI() {
        const lobbyData = {
            playerCount: Object.keys(this.players).length,
            maxPlayers: this.config.maxPlayers,
            players: Object.values(this.players).map(p => ({ id: p.id, name: p.name, team: p.team }))
        };
        this.io.emit('LOBBY_UPDATE', lobbyData);
    }

    notifyPlayerJoined(playerId) {
        this.io.emit('PLAYER_JOINED', this.players[playerId]);
    }

    notifyPlayerLeft(playerId) {
        this.io.emit('PLAYER_LEFT', playerId);
    }

    broadcast(data) {
        this.io.emit('SERVER_EVENT', data);
    }
}

module.exports = MatchManager;
