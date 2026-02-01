import { BoardRenderer } from './board-renderer.js';
import { ChessEngine } from './chess-engine.js';
import { NetworkManager } from './network-manager.js';
import { UIController } from './ui-controller.js';

class ChessGame {
  constructor() {
    this.renderer = null;
    this.engine = null;
    this.network = null;
    this.ui = null;
    
    this.selectedSquare = null;
    this.legalMoves = [];
    this.playerColor = null;
    this.gameStarted = false;
    this.moveCount = 0;
    
    this.init();
  }

  async init() {
    this.ui = new UIController();
    this.engine = new ChessEngine();
    this.network = new NetworkManager();
    
    this.renderer = new BoardRenderer('chess-board', {
      boardSize: 640,
      orientation: 'white',
      usePlaceholderText: false,
      onSquareClick: (square) => this.handleSquareClick(square),
      onPieceDrop: (from, to) => this.handlePieceDrop(from, to)
    });
    
    this.renderer.render(this.engine.getFen());
    
    this.setupNetworkHandlers();
    this.setupUIHandlers();
    
    try {
      await this.network.connect();
      this.ui.setStatus('Connected. Create or join a game.');
    } catch (error) {
      this.ui.showError('Failed to connect to server');
      this.ui.setStatus('Connection failed');
    }
  }

  setupNetworkHandlers() {
    this.network.onGameCreated = (data) => {
      this.playerColor = data.color;
      this.ui.setGameId(data.gameId);
      this.ui.setPlayerColor(data.color);
      this.ui.setStatus('Waiting for opponent...');
      this.ui.enableGameControls();
    };

    this.network.onGameJoined = (data) => {
      this.playerColor = data.color;
      this.ui.setGameId(data.gameId);
      this.ui.setPlayerColor(data.color);
      this.ui.setStatus('Waiting for game to start...');
      this.ui.enableGameControls();
    };

    this.network.onGameStart = (data) => {
      this.gameStarted = true;
      
      if (this.playerColor === 'black') {
        this.renderer.flipBoard();
      }
      
      this.engine.loadFen(data.fen);
      this.renderer.render(data.fen);
      this.ui.setFen(data.fen);
      this.ui.setTurn('white');
      this.ui.setOpponentName('Opponent');
      this.ui.clearMoveHistory();
      this.moveCount = 0;
      
      const turn = this.engine.getTurn();
      if ((turn === 'w' && this.playerColor === 'white') || 
          (turn === 'b' && this.playerColor === 'black')) {
        this.ui.setStatus('Your turn');
      } else {
        this.ui.setStatus("Opponent's turn");
      }
      
      this.ui.showSuccess('Game started!');
    };

    this.network.onMoveMade = (data) => {
      this.engine.loadFen(data.fen);
      this.renderer.render(data.fen);
      this.ui.setFen(data.fen);
      this.ui.setTurn(data.turn);
      
      this.renderer.clearHighlights();
      this.selectedSquare = null;
      this.legalMoves = [];
      
      if (data.gameOver) {
        this.handleGameOver(data.result);
      } else {
        const turn = this.engine.getTurn();
        if ((turn === 'w' && this.playerColor === 'white') || 
            (turn === 'b' && this.playerColor === 'black')) {
          this.ui.setStatus('Your turn');
        } else {
          this.ui.setStatus("Opponent's turn");
        }
      }
    };

    this.network.onPlayerDisconnected = () => {
      this.ui.showError('Opponent disconnected');
      this.ui.setStatus('Opponent disconnected');
      this.gameStarted = false;
      this.ui.disableGameControls();
    };

    this.network.onError = (message) => {
      this.ui.showError(message);
    };
  }

  setupUIHandlers() {
    this.ui.onCreateGame(() => {
      this.network.createGame();
    });

    this.ui.onJoinGame(() => {
      const gameId = this.ui.getGameIdInput();
      if (!gameId) {
        this.ui.showError('Please enter a game ID');
        return;
      }
      this.network.joinGame(gameId);
      this.ui.clearGameIdInput();
    });

    this.ui.onFlipBoard(() => {
      const targetOrientation = this.playerColor === 'white' ? 'black' : 'white';
      if (this.renderer.orientation !== targetOrientation) {
        this.renderer.flipBoard();
      }
    });
  }

  handleSquareClick(square) {
    if (!this.gameStarted) return;
    
    const turn = this.engine.getTurn();
    const isMyTurn = (turn === 'w' && this.playerColor === 'white') || 
                     (turn === 'b' && this.playerColor === 'black');
    
    if (!isMyTurn) {
      this.ui.showError("Not your turn");
      return;
    }

    const piece = this.engine.getPieceAt(square);
    
    if (this.selectedSquare) {
      if (this.legalMoves.includes(square)) {
        this.makeMove(this.selectedSquare, square);
      } else if (piece && this.engine.getPieceColor(piece) === turn) {
        this.selectSquare(square);
      } else {
        this.renderer.clearHighlights();
        this.selectedSquare = null;
        this.legalMoves = [];
      }
    } else {
      if (piece && this.engine.getPieceColor(piece) === turn) {
        this.selectSquare(square);
      }
    }
  }

  handlePieceDrop(from, to) {
    if (!this.gameStarted) return;
    
    const turn = this.engine.getTurn();
    const isMyTurn = (turn === 'w' && this.playerColor === 'white') || 
                     (turn === 'b' && this.playerColor === 'black');
    
    if (!isMyTurn) {
      this.renderer.render(this.engine.getFen());
      return;
    }

    const piece = this.engine.getPieceAt(from);
    if (!piece || this.engine.getPieceColor(piece) !== turn) {
      this.renderer.render(this.engine.getFen());
      return;
    }

    this.makeMove(from, to);
  }

  selectSquare(square) {
    this.renderer.clearHighlights();
    this.selectedSquare = square;
    this.legalMoves = this.engine.getLegalMoves(square);
    
    this.renderer.highlightSquare(square, 'selected');
    this.legalMoves.forEach(move => {
      this.renderer.highlightSquare(move, 'legal-move');
    });
  }

  makeMove(from, to) {
    const moveData = {
      from: from,
      to: to,
      promotion: 'q'
    };
    
    this.network.sendMove(moveData);
  }

  handleGameOver(result) {
    this.gameStarted = false;
    
    let message = '';
    switch (result) {
      case 'white-wins':
        message = 'White wins by checkmate!';
        break;
      case 'black-wins':
        message = 'Black wins by checkmate!';
        break;
      case 'draw':
        message = 'Game drawn';
        break;
      case 'stalemate':
        message = 'Stalemate';
        break;
    }
    
    this.ui.setStatus(message);
    this.ui.showSuccess(message);
  }
}

const game = new ChessGame();

