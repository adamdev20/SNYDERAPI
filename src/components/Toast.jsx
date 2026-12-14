import React from 'react';

export default function Toast({ message, visible }) {
  return (
    <div id="snyd-toast" className={visible ? 'show' : ''}>
      {message}
    </div>
  );
}
