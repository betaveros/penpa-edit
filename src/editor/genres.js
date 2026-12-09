// Tool sets for common genres. Choosing one fills the Tab list with the tools
// that genre is set and solved with (Penpa's "Constraints" list hides the other
// modes instead; here they stay one click away). Square boards only.

const digits = [{ tool: 'sudoku', sub: '1' }, { tool: 'sudoku', sub: '2' }, { tool: 'sudoku', sub: '3' }];
const shape = (sub) => ({ tool: 'symbol', sub });

/** [group, [[name, slots, {edges}]]]; `edges` turns on Draw on edges, for clues that sit between cells. */
export const GENRES = [
  ['Sudoku', [
    ['Classic', digits],
    ['Odd even', [...digits, shape('circle_L'), shape('square_L')]],
    ['Arrow', [...digits, { tool: 'special', sub: 'arrows' }, { tool: 'special', sub: 'direction' }, shape('sudokumore')]],
    ['Thermo', [...digits, { tool: 'special', sub: 'thermo' }, { tool: 'special', sub: 'nobulbthermo' }]],
    ['Little killer', [...digits, shape('arrow_eight')]],
    ['Killer', [...digits, { tool: 'cage', sub: '1' }, { tool: 'number', sub: '11', style: 1 }, { tool: 'number', sub: '3' }]],
    ['Difference', [...digits, { tool: 'number', sub: '5', style: 6 }], { edges: true }],
    ['Kropki', [...digits, shape('circle_SS'), shape('bars_B')], { edges: true }],
    ['Palindrome', [...digits, { tool: 'line', sub: '2', style: 5 }, { tool: 'line', sub: '1', style: 5 }]],
    ['Sandwich', [...digits, { tool: 'number', sub: '1', style: 1 }]],
    ['Quadruple', [...digits, { tool: 'number', sub: '4' }, { tool: 'number', sub: '5' }, shape('circle_M')], { edges: true }],
    ['XV', [...digits, { tool: 'number', sub: '5', style: 6 }], { edges: true }],
    ['Between line', [...digits, shape('circle_L'), { tool: 'line', sub: '2', style: 5 }]],
    ['Battenberg', [...digits, shape('sudokuetc')], { edges: true }],
  ]],
  ['Puzzle', [
    ['Slitherlink', [{ tool: 'number', sub: '1', style: 1 }, { tool: 'combi', sub: 'edgex' }, { tool: 'lineE', sub: '1' }, { tool: 'surface' }]],
    ['Tapa', [{ tool: 'number', sub: '4', style: 1 }, { tool: 'combi', sub: 'blpo' }, { tool: 'surface' }]],
    ['Star battle', [{ tool: 'lineE', sub: '1' }, { tool: 'combi', sub: 'star' }, shape('star')]],
    ['Tents', [{ tool: 'number', sub: '1', style: 1 }, { tool: 'combi', sub: 'tents' }, shape('tents')]],
    ['Minesweeper', [{ tool: 'number', sub: '1', style: 1 }, { tool: 'combi', sub: 'mines' }, shape('sun_moon')]],
    ['Akari', [{ tool: 'lineE', sub: '1' }, { tool: 'combi', sub: 'akari' }, shape('sun_moon')]],
  ]],
];
