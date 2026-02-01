const { Chess } = require('chess.js');

class GameManager {
  constructor() {
    this.games = new Map();
  }

  createGame(playerId) {
    const gameId = this.generateGameId();
    const chess = new Chess();
    
    this.games.set(gameId, {
      id: gameId,
      whitePlayer: playerId,
      blackPlayer: null,
      chess: chess,
      fen: chess.fen(),
      turn: 'white',
      gameOver: false,
      result: null
    });

    return gameId;
  }

  joinGame(gameId, playerId) {
    const game = this.games.get(gameId);
    if (game && !game.blackPlayer) {
      game.blackPlayer = playerId;
      return true;
    }
    return false;
  }

  getGame(gameId) {
    return this.games.get(gameId);
  }

  makeMove(gameId, move, playerColor) {
    const game = this.games.get(gameId);
    if (!game) return false;

    const currentTurn = game.chess.turn() === 'w' ? 'white' : 'black';
    if (currentTurn !== playerColor) return false;

    try {
      const result = game.chess.move(move);
      if (!result) return false;

      game.fen = game.chess.fen();
      game.turn = game.chess.turn() === 'w' ? 'white' : 'black';

      if (game.chess.isGameOver()) {
        game.gameOver = true;
        if (game.chess.isCheckmate()) {
          game.result = currentTurn === 'white' ? 'white-wins' : 'black-wins';
        } else if (game.chess.isDraw()) {
          game.result = 'draw';
        } else if (game.chess.isStalemate()) {
          game.result = 'stalemate';
        }
      }

      return true;
    } catch (error) {
      console.error('Move error:', error);
      return false;
    }
  }

  findGameByPlayer(playerId) {
    for (const [gameId, game] of this.games.entries()) {
      if (game.whitePlayer === playerId || game.blackPlayer === playerId) {
        return gameId;
      }
    }
    return null;
  }

  removeGame(gameId) {
    this.games.delete(gameId);
  }

  generateGameId() {
    return Math.random().toString(36).substring(2, 9);
  }
}

module.exports = GameManager;
