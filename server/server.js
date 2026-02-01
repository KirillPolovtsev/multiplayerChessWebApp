const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');
const GameManager = require('./game-manager');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '../public')));

const gameManager = new GameManager();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('create-game', () => {
    const gameId = gameManager.createGame(socket.id);
    socket.join(gameId);
    socket.emit('game-created', { gameId, color: 'white' });
    console.log(`Game created: ${gameId}`);
  });

  socket.on('join-game', (gameId) => {
    const game = gameManager.getGame(gameId);
    
    if (!game) {
      socket.emit('error', { message: 'Game not found' });
      return;
    }

    if (game.blackPlayer) {
      socket.emit('error', { message: 'Game is full' });
      return;
    }

    gameManager.joinGame(gameId, socket.id);
    socket.join(gameId);
    socket.emit('game-joined', { gameId, color: 'black' });
    
    io.to(gameId).emit('game-start', {
      whitePlayer: game.whitePlayer,
      blackPlayer: game.blackPlayer,
      fen: game.fen
    });
    
    console.log(`Player joined game: ${gameId}`);
  });

  socket.on('move', ({ gameId, move }) => {
    const game = gameManager.getGame(gameId);
    
    if (!game) {
      socket.emit('error', { message: 'Game not found' });
      return;
    }

    const playerColor = game.whitePlayer === socket.id ? 'white' : 'black';
    
    if (!gameManager.makeMove(gameId, move, playerColor)) {
      socket.emit('error', { message: 'Invalid move' });
      return;
    }

    io.to(gameId).emit('move-made', {
      move,
      fen: game.fen,
      turn: game.turn,
      gameOver: game.gameOver,
      result: game.result
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    const gameId = gameManager.findGameByPlayer(socket.id);
    
    if (gameId) {
      io.to(gameId).emit('player-disconnected');
      gameManager.removeGame(gameId);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
