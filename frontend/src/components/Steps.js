import React from 'react';

const STEPS = ['Seats', 'Payment', 'Ticket'];

const Steps = ({ current }) => (
  <ol className="steps" aria-label="Booking progress">
    {STEPS.map((label, i) => {
      const step = i + 1;
      return (
        <li
          key={label}
          className={step < current ? 'done' : undefined}
          aria-current={step === current ? 'step' : undefined}
        >
          <span>{label}</span>
        </li>
      );
    })}
  </ol>
);

export default Steps;
