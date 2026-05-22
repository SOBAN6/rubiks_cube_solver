export type FaceColor = 'W' | 'Y' | 'R' | 'O' | 'B' | 'G';
export type Face = 'U' | 'D' | 'L' | 'R' | 'F' | 'B';
export type Move = Face | `${Face}'` | `${Face}2`;

export const FACE_COLORS: Record<FaceColor, string> = {
  W: '#FFFFFF',
  Y: '#FFD500',
  R: '#FF0000',
  O: '#FF8C00',
  B: '#0000FF',
  G: '#00FF00',
};

export const FACE_NAMES: Record<Face, string> = {
  U: 'Up',
  D: 'Down',
  L: 'Left',
  R: 'Right',
  F: 'Front',
  B: 'Back',
};

// Standard cube orientation:
// U (Up) = White, D (Down) = Yellow
// F (Front) = Green, B (Back) = Blue
// L (Left) = Orange, R (Right) = Red

export class CubeState {
  // Each face is a 3x3 grid, stored as flat array [0-8]
  // Index mapping: 0 1 2
  //                3 4 5
  //                6 7 8
  faces: Record<Face, FaceColor[]>;

  constructor() {
    this.faces = {
      U: Array(9).fill('W'),
      D: Array(9).fill('Y'),
      F: Array(9).fill('G'),
      B: Array(9).fill('B'),
      L: Array(9).fill('O'),
      R: Array(9).fill('R'),
    };
  }

  clone(): CubeState {
    const newState = new CubeState();
    (Object.keys(this.faces) as Face[]).forEach(face => {
      newState.faces[face] = [...this.faces[face]];
    });
    return newState;
  }

  // Apply a single move
  applyMove(move: Move): void {
    const face = move[0] as Face;
    const isPrime = move.includes("'");
    const isDouble = move.includes('2');
    const times = isDouble ? 2 : isPrime ? 3 : 1;

    for (let i = 0; i < times; i++) {
      this.rotateFace(face);
    }
  }

  // Apply a sequence of moves
  applyMoves(moves: Move[]): void {
    moves.forEach(move => this.applyMove(move));
  }

  private rotateFace(face: Face): void {
    const f = this.faces[face];
    // Rotate face clockwise
    const temp = [...f];
    f[0] = temp[6]; f[1] = temp[3]; f[2] = temp[0];
    f[3] = temp[7]; f[4] = temp[4]; f[5] = temp[1];
    f[6] = temp[8]; f[7] = temp[5]; f[8] = temp[2];

    // Rotate adjacent edges
    this.rotateAdjacentEdges(face);
  }

  private rotateAdjacentEdges(face: Face): void {
    const temp: FaceColor[] = [];

    switch (face) {
      case 'U':
        // U: F[0,1,2] -> R[0,1,2] -> B[0,1,2] -> L[0,1,2] -> F[0,1,2]
        temp.push(...[this.faces.F[0], this.faces.F[1], this.faces.F[2]]);
        [this.faces.F[0], this.faces.F[1], this.faces.F[2]] = [this.faces.R[0], this.faces.R[1], this.faces.R[2]];
        [this.faces.R[0], this.faces.R[1], this.faces.R[2]] = [this.faces.B[0], this.faces.B[1], this.faces.B[2]];
        [this.faces.B[0], this.faces.B[1], this.faces.B[2]] = [this.faces.L[0], this.faces.L[1], this.faces.L[2]];
        [this.faces.L[0], this.faces.L[1], this.faces.L[2]] = temp;
        break;
      case 'D':
        // D: F[6,7,8] -> L[6,7,8] -> B[6,7,8] -> R[6,7,8] -> F[6,7,8]
        temp.push(...[this.faces.F[6], this.faces.F[7], this.faces.F[8]]);
        [this.faces.F[6], this.faces.F[7], this.faces.F[8]] = [this.faces.L[6], this.faces.L[7], this.faces.L[8]];
        [this.faces.L[6], this.faces.L[7], this.faces.L[8]] = [this.faces.B[6], this.faces.B[7], this.faces.B[8]];
        [this.faces.B[6], this.faces.B[7], this.faces.B[8]] = [this.faces.R[6], this.faces.R[7], this.faces.R[8]];
        [this.faces.R[6], this.faces.R[7], this.faces.R[8]] = temp;
        break;
      case 'F':
        // F: U[6,7,8] -> R[0,3,6] -> D[2,1,0] -> L[8,5,2] -> U[6,7,8]
        temp.push(...[this.faces.U[6], this.faces.U[7], this.faces.U[8]]);
        [this.faces.U[6], this.faces.U[7], this.faces.U[8]] = [this.faces.L[8], this.faces.L[5], this.faces.L[2]];
        [this.faces.L[8], this.faces.L[5], this.faces.L[2]] = [this.faces.D[2], this.faces.D[1], this.faces.D[0]];
        [this.faces.D[2], this.faces.D[1], this.faces.D[0]] = [this.faces.R[0], this.faces.R[3], this.faces.R[6]];
        [this.faces.R[0], this.faces.R[3], this.faces.R[6]] = temp;
        break;
      case 'B':
        // B: U[2,1,0] -> L[0,3,6] -> D[6,7,8] -> R[8,5,2] -> U[2,1,0]
        temp.push(...[this.faces.U[2], this.faces.U[1], this.faces.U[0]]);
        [this.faces.U[2], this.faces.U[1], this.faces.U[0]] = [this.faces.R[8], this.faces.R[5], this.faces.R[2]];
        [this.faces.R[8], this.faces.R[5], this.faces.R[2]] = [this.faces.D[6], this.faces.D[7], this.faces.D[8]];
        [this.faces.D[6], this.faces.D[7], this.faces.D[8]] = [this.faces.L[0], this.faces.L[3], this.faces.L[6]];
        [this.faces.L[0], this.faces.L[3], this.faces.L[6]] = temp;
        break;
      case 'L':
        // L: U[0,3,6] -> F[0,3,6] -> D[0,3,6] -> B[8,5,2] -> U[0,3,6]
        temp.push(...[this.faces.U[0], this.faces.U[3], this.faces.U[6]]);
        [this.faces.U[0], this.faces.U[3], this.faces.U[6]] = [this.faces.B[8], this.faces.B[5], this.faces.B[2]];
        [this.faces.B[8], this.faces.B[5], this.faces.B[2]] = [this.faces.D[0], this.faces.D[3], this.faces.D[6]];
        [this.faces.D[0], this.faces.D[3], this.faces.D[6]] = [this.faces.F[0], this.faces.F[3], this.faces.F[6]];
        [this.faces.F[0], this.faces.F[3], this.faces.F[6]] = temp;
        break;
      case 'R':
        // R: U[8,5,2] -> B[0,3,6] -> D[8,5,2] -> F[8,5,2] -> U[8,5,2]
        temp.push(...[this.faces.U[8], this.faces.U[5], this.faces.U[2]]);
        [this.faces.U[8], this.faces.U[5], this.faces.U[2]] = [this.faces.F[8], this.faces.F[5], this.faces.F[2]];
        [this.faces.F[8], this.faces.F[5], this.faces.F[2]] = [this.faces.D[8], this.faces.D[5], this.faces.D[2]];
        [this.faces.D[8], this.faces.D[5], this.faces.D[2]] = [this.faces.B[0], this.faces.B[3], this.faces.B[6]];
        [this.faces.B[0], this.faces.B[3], this.faces.B[6]] = temp;
        break;
    }
  }

  isSolved(): boolean {
    return (Object.keys(this.faces) as Face[]).every(face => 
      this.faces[face].every(color => color === this.faces[face][0])
    );
  }

  // Generate a random scramble
  static generateScramble(length: number = 25): Move[] {
    const faces: Face[] = ['U', 'D', 'L', 'R', 'F', 'B'];
    const modifiers = ['', "'", '2'];
    const scramble: Move[] = [];
    let lastFace: Face | null = null;

    for (let i = 0; i < length; i++) {
      let face: Face;
      do {
        face = faces[Math.floor(Math.random() * faces.length)];
      } while (face === lastFace);

      const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
      scramble.push(`${face}${modifier}` as Move);
      lastFace = face;
    }

    return scramble;
  }

  // Get cube as string representation for solver
  toSolverString(): string {
    // Order: U, R, F, D, L, B
    const order: Face[] = ['U', 'R', 'F', 'D', 'L', 'B'];
    return order.map(face => this.faces[face].join('')).join('');
  }
}
