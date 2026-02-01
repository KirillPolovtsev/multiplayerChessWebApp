export class ChessEngine {
  constructor() {
    this.position = this.getStartPosition();
    this.turn = 'w';
    this.moveHistory = [];
    this.capturedPieces = { w: [], b: [] };
  }

  getStartPosition() {
    return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  }

  loadFen(fen) {
    this.position = fen;
    const parts = fen.split(' ');
    this.turn = parts[1] || 'w';
  }

  getFen() {
    return this.position;
  }

  getTurn() {
    return this.turn;
  }

  getPieceAt(square) {
    const coords = this.squareToCoords(square);
    const ranks = this.position.split(' ')[0].split('/');
    
    if (coords.rank < 0 || coords.rank > 7 || coords.file < 0 || coords.file > 7) {
      return null;
    }
    
    const rank = ranks[coords.rank];
    let fileIndex = 0;
    
    for (let char of rank) {
      if (isNaN(char)) {
        if (fileIndex === coords.file) {
          return char;
        }
        fileIndex++;
      } else {
        fileIndex += parseInt(char);
      }
    }
    
    return null;
  }

  squareToCoords(square) {
    const files = 'abcdefgh';
    const file = files.indexOf(square[0]);
    const rank = 8 - parseInt(square[1]);
    return { rank, file };
  }

  coordsToSquare(rank, file) {
    const files = 'abcdefgh';
    return files[file] + (8 - rank);
  }

  isValidSquare(square) {
    return /^[a-h][1-8]$/.test(square);
  }

  getPieceColor(piece) {
    if (!piece) return null;
    return piece === piece.toUpperCase() ? 'w' : 'b';
  }

  getLegalMoves(square) {
    const piece = this.getPieceAt(square);
    if (!piece) return [];
    
    const pieceColor = this.getPieceColor(piece);
    if (pieceColor !== this.turn) return [];
    
    const moves = [];
    const pieceType = piece.toLowerCase();
    const coords = this.squareToCoords(square);
    
    switch (pieceType) {
      case 'p':
        moves.push(...this.getPawnMoves(square, coords, pieceColor));
        break;
      case 'n':
        moves.push(...this.getKnightMoves(square, coords, pieceColor));
        break;
      case 'b':
        moves.push(...this.getBishopMoves(square, coords, pieceColor));
        break;
      case 'r':
        moves.push(...this.getRookMoves(square, coords, pieceColor));
        break;
      case 'q':
        moves.push(...this.getQueenMoves(square, coords, pieceColor));
        break;
      case 'k':
        moves.push(...this.getKingMoves(square, coords, pieceColor));
        break;
    }
    
    return moves;
  }

  getPawnMoves(square, coords, color) {
    const moves = [];
    const direction = color === 'w' ? -1 : 1;
    const startRank = color === 'w' ? 6 : 1;
    
    const forwardOne = this.coordsToSquare(coords.rank + direction, coords.file);
    if (this.isValidSquare(forwardOne) && !this.getPieceAt(forwardOne)) {
      moves.push(forwardOne);
      
      if (coords.rank === startRank) {
        const forwardTwo = this.coordsToSquare(coords.rank + direction * 2, coords.file);
        if (!this.getPieceAt(forwardTwo)) {
          moves.push(forwardTwo);
        }
      }
    }
    
    const captureLeft = this.coordsToSquare(coords.rank + direction, coords.file - 1);
    if (this.isValidSquare(captureLeft)) {
      const targetPiece = this.getPieceAt(captureLeft);
      if (targetPiece && this.getPieceColor(targetPiece) !== color) {
        moves.push(captureLeft);
      }
    }
    
    const captureRight = this.coordsToSquare(coords.rank + direction, coords.file + 1);
    if (this.isValidSquare(captureRight)) {
      const targetPiece = this.getPieceAt(captureRight);
      if (targetPiece && this.getPieceColor(targetPiece) !== color) {
        moves.push(captureRight);
      }
    }
    
    return moves;
  }

  getKnightMoves(square, coords, color) {
    const moves = [];
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    
    for (const [rankOffset, fileOffset] of offsets) {
      const targetSquare = this.coordsToSquare(coords.rank + rankOffset, coords.file + fileOffset);
      if (this.isValidSquare(targetSquare)) {
        const targetPiece = this.getPieceAt(targetSquare);
        if (!targetPiece || this.getPieceColor(targetPiece) !== color) {
          moves.push(targetSquare);
        }
      }
    }
    
    return moves;
  }

  getBishopMoves(square, coords, color) {
    return this.getSlidingMoves(coords, color, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  }

  getRookMoves(square, coords, color) {
    return this.getSlidingMoves(coords, color, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
  }

  getQueenMoves(square, coords, color) {
    return this.getSlidingMoves(coords, color, [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ]);
  }

  getKingMoves(square, coords, color) {
    const moves = [];
    const offsets = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];
    
    for (const [rankOffset, fileOffset] of offsets) {
      const targetSquare = this.coordsToSquare(coords.rank + rankOffset, coords.file + fileOffset);
      if (this.isValidSquare(targetSquare)) {
        const targetPiece = this.getPieceAt(targetSquare);
        if (!targetPiece || this.getPieceColor(targetPiece) !== color) {
          moves.push(targetSquare);
        }
      }
    }
    
    return moves;
  }

  getSlidingMoves(coords, color, directions) {
    const moves = [];
    
    for (const [rankDir, fileDir] of directions) {
      let currentRank = coords.rank + rankDir;
      let currentFile = coords.file + fileDir;
      
      while (currentRank >= 0 && currentRank <= 7 && currentFile >= 0 && currentFile <= 7) {
        const targetSquare = this.coordsToSquare(currentRank, currentFile);
        const targetPiece = this.getPieceAt(targetSquare);
        
        if (!targetPiece) {
          moves.push(targetSquare);
        } else {
          if (this.getPieceColor(targetPiece) !== color) {
            moves.push(targetSquare);
          }
          break;
        }
        
        currentRank += rankDir;
        currentFile += fileDir;
      }
    }
    
    return moves;
  }

  makeMove(from, to) {
    if (!this.isValidSquare(from) || !this.isValidSquare(to)) {
      return false;
    }
    
    const piece = this.getPieceAt(from);
    if (!piece) return false;
    
    const pieceColor = this.getPieceColor(piece);
    if (pieceColor !== this.turn) return false;
    
    const legalMoves = this.getLegalMoves(from);
    if (!legalMoves.includes(to)) return false;
    
    const capturedPiece = this.getPieceAt(to);
    if (capturedPiece) {
      this.capturedPieces[pieceColor].push(capturedPiece);
    }
    
    const newFen = this.applyMove(from, to, piece);
    this.position = newFen;
    this.turn = this.turn === 'w' ? 'b' : 'w';
    
    this.moveHistory.push({
      from,
      to,
      piece,
      captured: capturedPiece,
      fen: newFen
    });
    
    return true;
  }

  applyMove(from, to, piece) {
    const parts = this.position.split(' ');
    const ranks = parts[0].split('/');
    
    const fromCoords = this.squareToCoords(from);
    const toCoords = this.squareToCoords(to);
    
    ranks[fromCoords.rank] = this.removePieceFromRank(ranks[fromCoords.rank], fromCoords.file);
    ranks[toCoords.rank] = this.setPieceInRank(ranks[toCoords.rank], toCoords.file, piece);
    
    parts[0] = ranks.join('/');
    parts[1] = this.turn === 'w' ? 'b' : 'w';
    
    const moveNumber = parseInt(parts[5] || '1');
    parts[5] = this.turn === 'b' ? moveNumber + 1 : moveNumber;
    
    return parts.join(' ');
  }

  removePieceFromRank(rank, fileIndex) {
    let result = '';
    let currentFile = 0;
    let emptyCount = 0;
    
    for (let char of rank) {
      if (isNaN(char)) {
        if (currentFile === fileIndex) {
          emptyCount++;
        } else {
          if (emptyCount > 0) {
            result += emptyCount;
            emptyCount = 0;
          }
          result += char;
        }
        currentFile++;
      } else {
        const spaces = parseInt(char);
        if (currentFile + spaces > fileIndex && currentFile <= fileIndex) {
          const before = fileIndex - currentFile;
          const after = spaces - before - 1;
          if (before > 0) result += before;
          emptyCount++;
          if (after > 0) emptyCount += after;
          currentFile += spaces;
        } else {
          if (emptyCount > 0) {
            result += emptyCount;
            emptyCount = 0;
          }
          result += char;
          currentFile += spaces;
        }
      }
    }
    
    if (emptyCount > 0) {
      result += emptyCount;
    }
    
    return result;
  }

  setPieceInRank(rank, fileIndex, piece) {
    let result = '';
    let currentFile = 0;
    let placed = false;
    
    for (let char of rank) {
      if (isNaN(char)) {
        if (currentFile === fileIndex && !placed) {
          result += piece;
          placed = true;
        } else {
          result += char;
        }
        currentFile++;
      } else {
        const spaces = parseInt(char);
        if (currentFile + spaces > fileIndex && currentFile <= fileIndex && !placed) {
          const before = fileIndex - currentFile;
          const after = spaces - before - 1;
          if (before > 0) result += before;
          result += piece;
          if (after > 0) result += after;
          placed = true;
          currentFile += spaces;
        } else {
          result += char;
          currentFile += spaces;
        }
      }
    }
    
    return result;
  }

  isGameOver() {
    return false;
  }

  getGameResult() {
    return null;
  }

  getMoveHistory() {
    return this.moveHistory;
  }
}
