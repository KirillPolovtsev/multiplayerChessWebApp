export class NetworkManager {
  constructor() {
    this.socket = null;
    this.gameId = null;
    this.playerColor = null;
    this.connected = false;
    
    this.onGameCreated = null;
    this.onGameJoined = null;
    this.onGameStart = null;
    this.onMoveMade = null;
    this.onPlayerDisconnected = null;
    this.onError = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.socket = io();
      
      this.socket.on('connect', () => {
        console.log('Connected to server');
        this.connected = true;
        resolve();
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from server');
        this.connected = false;
      });

      this.socket.on('game-created', (data) => {
        console.log('Game created:', data);
        this.gameId = data.gameId;
        this.playerColor = data.color;
        if (this.onGameCreated) {
          this.onGameCreated(data);
        }
      });

      this.socket.on('game-joined', (data) => {
        console.log('Game joined:', data);
        this.gameId = data.gameId;
        this.playerColor = data.color;
        if (this.onGameJoined) {
          this.onGameJoined(data);
        }
      });

      this.socket.on('game-start', (data) => {
        console.log('Game started:', data);
        if (this.onGameStart) {
          this.onGameStart(data);
        }
      });

      this.socket.on('move-made', (data) => {
        console.log('Move made:', data);
        if (this.onMoveMade) {
          this.onMoveMade(data);
        }
      });

      this.socket.on('player-disconnected', () => {
        console.log('Opponent disconnected');
        if (this.onPlayerDisconnected) {
          this.onPlayerDisconnected();
        }
      });

      this.socket.on('error', (data) => {
        console.error('Server error:', data.message);
        if (this.onError) {
          this.onError(data.message);
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        reject(error);
      });
    });
  }

  createGame() {
    if (!this.connected) {
      console.error('Not connected to server');
      return;
    }
    this.socket.emit('create-game');
  }

  joinGame(gameId) {
    if (!this.connected) {
      console.error('Not connected to server');
      return;
    }
    this.socket.emit('join-game', gameId);
  }

  sendMove(move) {
    if (!this.connected || !this.gameId) {
      console.error('Not in a game');
      return;
    }
    this.socket.emit('move', {
      gameId: this.gameId,
      move: move
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.connected = false;
    }
  }

  getGameId() {
    return this.gameId;
  }

  getPlayerColor() {
    return this.playerColor;
  }

  isConnected() {
    return this.connected;
  }
}
