import React from 'react';
import Game from '../components/Game';
import SEO from '../components/SEO';

const GamePage = () => (
  <>
    <SEO title="Four in a row | Stanley Pratama Teguh" description="Tic-tac-toe on a 6 by 6 board against a minimax computer opponent." />
    <div className="mx-auto max-w-[34rem]">
      <header className="mb-10">
        <p className="text-[14px] font-medium muted">A small game</p>
        <h1 className="mt-1 text-4xl font-semibold tracking-display md:text-5xl">Four in a row</h1>
        <p className="mt-3 text-[17px] muted">
          Tic-tac-toe on a bigger board. The computer plans with minimax search, four moves deep, so it
          blocks and sets traps. It can be beaten.
        </p>
      </header>
      <Game />
    </div>
  </>
);

export default GamePage;
