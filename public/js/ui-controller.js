export class UIController {
  constructor() {
    this.elements = {
      gameIdDisplay: document.getElementById('game-id'),
      playerColorDisplay: document.getElementById('player-color'),
      statusDisplay: document.getElementById('status'),
      fenDisplay: document.getElementById('fen'),
      turnDisplay: document.getElementById('turn'),
      moveHistoryDisplay: document.getElementById('move-history'),
      playerName: document.getElementById('player-name'),
      opponentName: document.getElementById('opponent-name'),
      playerStatus: document.getElementById('player-status'),
      opponentStatus: document.getElementById('opponent-status'),
      
      createGameBtn: document.getElementById('create-game-btn'),
      joinGameBtn: document.getElementById('join-game-btn'),
      flipBoardBtn: document.getElementById('flip-board-btn'),
      gameIdInput: document.getElementById('game-id-input')
    };
    
    this.gameActive = false;
  }

  setGameId(gameId) {
    this.elements.gameIdDisplay.textContent = `Game ID: ${gameId}`;
  }

  setPlayerColor(color) {
    const colorText = color === 'white' ? 'White' : 'Black';
    this.elements.playerColorDisplay.textContent = `Playing as: ${colorText}`;
    this.elements.playerColorDisplay.className = `player-color ${color}`;
  }

  setStatus(status) {
    this.elements.statusDisplay.textContent = status;
  }

  setFen(fen) {
    this.elements.fenDisplay.textContent = fen;
  }

  setTurn(turn) {
    const turnText = turn === 'white' ? 'White' : 'Black';
    this.elements.turnDisplay.textContent = turnText;
    this.elements.turnDisplay.className = `info-value turn-${turn}`;
  }

  addMoveToHistory(moveNumber, whiteMove, blackMove = '') {
    const moveElement = document.createElement('div');
    moveElement.className = 'move-item';
    moveElement.innerHTML = `
      <span class="move-number">${moveNumber}.</span>
      <span class="move-white">${whiteMove}</span>
      ${blackMove ? `<span class="move-black">${blackMove}</span>` : ''}
    `;
    this.elements.moveHistoryDisplay.appendChild(moveElement);
    this.elements.moveHistoryDisplay.scrollTop = this.elements.moveHistoryDisplay.scrollHeight;
  }

  clearMoveHistory() {
    this.elements.moveHistoryDisplay.innerHTML = '';
  }

  setOpponentName(name) {
    this.elements.opponentName.textContent = name;
  }

  setOpponentStatus(status) {
    this.elements.opponentStatus.textContent = status;
  }

  setPlayerStatus(status) {
    this.elements.playerStatus.textContent = status;
  }

  enableGameControls() {
    this.elements.flipBoardBtn.disabled = false;
    this.elements.createGameBtn.disabled = true;
    this.elements.joinGameBtn.disabled = true;
    this.elements.gameIdInput.disabled = true;
    this.gameActive = true;
  }

  disableGameControls() {
    this.elements.flipBoardBtn.disabled = true;
    this.elements.createGameBtn.disabled = false;
    this.elements.joinGameBtn.disabled = false;
    this.elements.gameIdInput.disabled = false;
    this.gameActive = false;
  }

  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #f44336;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      errorDiv.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => errorDiv.remove(), 300);
    }, 3000);
  }

  showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    successDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
      successDiv.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => successDiv.remove(), 300);
    }, 3000);
  }

  getGameIdInput() {
    return this.elements.gameIdInput.value.trim();
  }

  clearGameIdInput() {
    this.elements.gameIdInput.value = '';
  }

  onCreateGame(callback) {
    this.elements.createGameBtn.addEventListener('click', callback);
  }

  onJoinGame(callback) {
    this.elements.joinGameBtn.addEventListener('click', callback);
  }

  onFlipBoard(callback) {
    this.elements.flipBoardBtn.addEventListener('click', callback);
  }
}
