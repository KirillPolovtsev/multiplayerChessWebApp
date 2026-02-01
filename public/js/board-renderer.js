export class BoardRenderer {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.boardSize = options.boardSize || 640;
    this.squareSize = this.boardSize / 8;
    this.orientation = options.orientation || 'white';
    this.pieceImagePath = options.pieceImagePath || 'assets/pieces/';
    this.usePlaceholderText = options.usePlaceholderText !== false;
    
    this.board = null;
    this.selectedSquare = null;
    this.highlightedSquares = [];
    this.draggedPiece = null;
    
    this.onSquareClick = options.onSquareClick || null;
    this.onPieceDrop = options.onPieceDrop || null;
    
    this.pieceSymbols = {
      'K': 'King', 'Q': 'Queen', 'R': 'Rook',
      'B': 'Bishop', 'N': 'Knight', 'P': 'Pawn',
      'k': 'king', 'q': 'queen', 'r': 'rook',
      'b': 'bishop', 'n': 'knight', 'p': 'pawn'
    };
    
    this.init();
  }

  init() {
    this.container.innerHTML = '';
    this.container.style.width = `${this.boardSize}px`;
    this.container.style.height = `${this.boardSize}px`;
    this.container.style.position = 'relative';
    
    this.createBoard();
  }

  createBoard() {
    if (this.board) {
      this.board.remove();
    }
    
    this.board = document.createElement('div');
    this.board.className = 'board-grid';
    this.board.style.display = 'grid';
    this.board.style.gridTemplateColumns = 'repeat(8, 1fr)';
    this.board.style.gridTemplateRows = 'repeat(8, 1fr)';
    this.board.style.width = '100%';
    this.board.style.height = '100%';
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const square = this.createSquare(row, col);
        this.board.appendChild(square);
      }
    }
    
    this.container.appendChild(this.board);
  }

  createSquare(row, col) {
    const square = document.createElement('div');
    const isLight = (row + col) % 2 === 0;
    
    square.className = `square ${isLight ? 'light' : 'dark'}`;
    square.dataset.row = row;
    square.dataset.col = col;
    square.dataset.square = this.getSquareName(row, col);
    
    square.style.position = 'relative';
    square.style.cursor = 'pointer';
    
    square.addEventListener('click', (e) => this.handleSquareClick(e));
    square.addEventListener('dragover', (e) => this.handleDragOver(e));
    square.addEventListener('drop', (e) => this.handleDrop(e));
    
    return square;
  }

  getSquareName(row, col) {
    const files = 'abcdefgh';
    const ranks = '87654321';
    
    if (this.orientation === 'white') {
      return files[col] + ranks[row];
    } else {
      return files[7 - col] + ranks[7 - row];
    }
  }

  getSquareCoords(squareName) {
    const files = 'abcdefgh';
    const ranks = '87654321';
    
    const file = squareName[0];
    const rank = squareName[1];
    
    if (this.orientation === 'white') {
      return {
        row: ranks.indexOf(rank),
        col: files.indexOf(file)
      };
    } else {
      return {
        row: 7 - ranks.indexOf(rank),
        col: 7 - files.indexOf(file)
      };
    }
  }

  setPosition(fen) {
    const parts = fen.split(' ');
    const position = parts[0];
    const ranks = position.split('/');
    
    this.clearBoard();
    
    ranks.forEach((rank, rowIndex) => {
      let colIndex = 0;
      
      for (let char of rank) {
        if (isNaN(char)) {
          const files = 'abcdefgh';
          const rankNumber = 8 - rowIndex;
          const squareName = files[colIndex] + rankNumber;
          this.setPiece(squareName, char);
          colIndex++;
        } else {
          colIndex += parseInt(char);
        }
      }
    });
  }

  setPiece(squareName, piece) {
    const coords = this.getSquareCoords(squareName);
    const square = this.getSquareElement(coords.row, coords.col);
    
    if (!square) return;
    
    const existingPiece = square.querySelector('.piece');
    if (existingPiece) {
      existingPiece.remove();
    }
    
    if (piece) {
      const pieceElement = this.createPiece(piece);
      square.appendChild(pieceElement);
    }
  }

  createPiece(piece) {
    const pieceElement = document.createElement('div');
    pieceElement.className = `piece piece-${piece}`;
    pieceElement.dataset.piece = piece;
    pieceElement.draggable = true;
    
    pieceElement.style.width = '100%';
    pieceElement.style.height = '100%';
    pieceElement.style.display = 'flex';
    pieceElement.style.alignItems = 'center';
    pieceElement.style.justifyContent = 'center';
    pieceElement.style.cursor = 'grab';
    pieceElement.style.userSelect = 'none';
    
    if (this.usePlaceholderText) {
      const color = piece === piece.toUpperCase() ? 'white' : 'black';
      const symbol = this.pieceSymbols[piece];
      pieceElement.textContent = symbol;
      pieceElement.style.fontSize = '0.7em';
      pieceElement.style.fontWeight = 'bold';
      pieceElement.style.color = color === 'white' ? '#f0f0f0' : '#333';
      pieceElement.style.textShadow = color === 'white' ? '1px 1px 2px #000' : '1px 1px 2px #fff';
    } else {
      const img = document.createElement('img');
      const color = piece === piece.toUpperCase() ? 'w' : 'b';
      img.src = `${this.pieceImagePath}${color}${piece.toUpperCase()}.png`;
      img.alt = piece;
      img.style.width = '90%';
      img.style.height = '90%';
      img.style.pointerEvents = 'none';
      pieceElement.appendChild(img);
    }
    
    pieceElement.addEventListener('dragstart', (e) => this.handleDragStart(e));
    pieceElement.addEventListener('dragend', (e) => this.handleDragEnd(e));
    
    return pieceElement;
  }

  clearBoard() {
    const pieces = this.board.querySelectorAll('.piece');
    pieces.forEach(piece => piece.remove());
  }

  getSquareElement(row, col) {
    return this.board.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  }

  highlightSquare(squareName, className = 'highlighted') {
    const coords = this.getSquareCoords(squareName);
    const square = this.getSquareElement(coords.row, coords.col);
    
    if (square) {
      square.classList.add(className);
      this.highlightedSquares.push(square);
    }
  }

  clearHighlights() {
    this.highlightedSquares.forEach(square => {
      square.classList.remove('highlighted', 'selected', 'legal-move');
    });
    this.highlightedSquares = [];
  }

  handleSquareClick(event) {
    const square = event.currentTarget;
    const squareName = square.dataset.square;
    
    if (this.onSquareClick) {
      this.onSquareClick(squareName, square);
    }
  }

  handleDragStart(event) {
    const piece = event.currentTarget;
    const square = piece.parentElement;
    
    this.draggedPiece = {
      element: piece,
      square: square.dataset.square,
      piece: piece.dataset.piece
    };
    
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', square.dataset.square);
    
    setTimeout(() => {
      piece.style.opacity = '0.5';
    }, 0);
  }

  handleDragEnd(event) {
    if (this.draggedPiece) {
      this.draggedPiece.element.style.opacity = '1';
      this.draggedPiece = null;
    }
  }

  handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }

  handleDrop(event) {
    event.preventDefault();
    
    const targetSquare = event.currentTarget;
    const targetSquareName = targetSquare.dataset.square;
    
    if (this.draggedPiece && this.onPieceDrop) {
      this.onPieceDrop(this.draggedPiece.square, targetSquareName);
    }
  }

  flipBoard() {
    const currentFen = this.getCurrentFen();
    this.orientation = this.orientation === 'white' ? 'black' : 'white';
    this.createBoard();
    
    if (currentFen) {
      this.setPosition(currentFen);
    }
  }

  getCurrentFen() {
    return this._currentFen || null;
  }

  render(fen) {
    this._currentFen = fen;
    this.setPosition(fen);
  }
}
