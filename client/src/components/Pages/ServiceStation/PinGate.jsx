import React, { useState } from "react";
import { checkPin, storePin } from "../../../ordering/client";

// Unlocks the Service Station; a correct PIN is remembered on the device
const PinGate = ({ text, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (await checkPin(pin)) {
        storePin(pin);
        onUnlock(pin);
      } else {
        setError(text.wrongPin);
      }
    } catch {
      setError(text.unreachable);
    }
  };

  return (
    <form className="pinGate" onSubmit={submit}>
      <h1>{text.title}</h1>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        maxLength={4}
        placeholder="PIN"
        aria-label="PIN"
        value={pin}
        onChange={event => setPin(event.target.value.replace(/\D/g, ''))}
        autoFocus
      />
      <button type="submit" disabled={pin.length !== 4}>{text.unlock}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
};

export default PinGate;
