# Chess Game

A multiplayer chess game built with vanilla JavaScript, HTML, SCSS, and Node.js with Socket.IO for real-time gameplay.

## Features

- **Multiplayer**: Real-time online chess with Socket.IO
- **Legal Move Validation**: Client-side and server-side move validation
- **Modular Architecture**: Separated concerns for easy customization
- **Graphics Abstraction Layer**: Designed for custom rendering implementations
- **Responsive Design**: Modern UI with SCSS styling
- **Drag & Drop**: Intuitive piece movement
- **Game Management**: Create/join games with unique game IDs

## Project Structure

```
chessApp/
├── server/
│   ├── server.js          # Express + Socket.IO server
│   └── game-manager.js    # Game room and state management
├── public/
│   ├── index.html         # Main HTML page
│   ├── css/
│   │   └── styles.scss    # SCSS styles
│   ├── js/
│   │   ├── main.js            # Application entry point
│   │   ├── chess-engine.js    # Chess game logic
│   │   ├── board-renderer.js  # Graphics abstraction layer
│   │   ├── network-manager.js # Socket.IO client wrapper
│   │   └── ui-controller.js   # UI state management
├── package.json
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. (Optional) If you want to use SCSS compilation:
```bash
npm run sass
```

## Running the Application

Start the server:
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## How to Play

1. **Create a Game**: Click "Create New Game" to start a new game. You'll receive a Game ID.
2. **Share Game ID**: Share the Game ID with your opponent.
3. **Join a Game**: Your opponent enters the Game ID and clicks "Join Game".
4. **Play**: Once both players are connected, the game starts. White moves first.
5. **Make Moves**: Click a piece to select it, then click the destination square. You can also drag and drop pieces.

## Architecture Overview

### Backend (`server/`)

- **server.js**: Express server with Socket.IO for WebSocket communication
- **game-manager.js**: Manages game rooms, player connections, and game state using chess.js

### Frontend (`public/js/`)

- **main.js**: Orchestrates all modules and handles game flow
- **chess-engine.js**: Custom chess logic implementation (can be replaced with chess.js client-side)
- **board-renderer.js**: Graphics abstraction layer - designed to be swapped with custom rendering (Canvas, WebGL, SVG)
- **network-manager.js**: Socket.IO client wrapper with event handling
- **ui-controller.js**: DOM manipulation and UI state management

## Custom Graphics Implementation

The `BoardRenderer` class in `board-renderer.js` is designed as an abstraction layer. To implement custom graphics:

1. The renderer uses placeholder text by default (King, Queen, etc.)
2. To use images, set `usePlaceholderText: false` and provide images in `assets/pieces/`
3. Image naming convention: `{color}{piece}.png` (e.g., `wK.png` for white king, `bQ.png` for black queen)
4. For custom rendering (Canvas/WebGL), extend or replace the `BoardRenderer` class while maintaining the same interface

### BoardRenderer Interface

```javascript
new BoardRenderer(containerId, {
  boardSize: 640,              // Board size in pixels
  orientation: 'white',         // 'white' or 'black'
  usePlaceholderText: true,     // Use text instead of images
  pieceImagePath: 'assets/pieces/',
  onSquareClick: (square) => {},
  onPieceDrop: (from, to) => {}
});

// Key methods:
renderer.render(fen)           // Render position from FEN
renderer.highlightSquare(square, className)
renderer.clearHighlights()
renderer.flipBoard()
```

## Dependencies

- **express**: Web server framework
- **socket.io**: Real-time bidirectional communication
- **chess.js**: Chess game logic (server-side)

## Development

The codebase uses ES6 modules for clean separation of concerns:

- Each module exports a single class
- Modules communicate through events and callbacks
- No global state pollution
- Easy to test and extend

## Future Enhancements

- Move history with algebraic notation
- Timer/clock functionality
- Game analysis and position evaluation
- Spectator mode
- Multiple game rooms
- Player authentication
- Game persistence
- Undo/redo moves
- Custom board themes

## License

ISC
