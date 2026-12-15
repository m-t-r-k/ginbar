import React, { useEffect, useState } from "react";
import './ServiceStation.scss';
import { checkPin, fetchBarState, setBarOpen, storedPin, storePin } from "../../../ordering/client";

// Barkeeper View (GLOSSARY): operator page on the live site, PIN-protected, not linked anywhere
const PinGate = ({ onUnlock }) => {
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
        setError('Wrong PIN');
      }
    } catch {
      setError('Server not reachable');
    }
  };

  return (
    <form className="pinGate" onSubmit={submit}>
      <h1>Service Station</h1>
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
      <button type="submit" disabled={pin.length !== 4}>Unlock</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
};

const ServiceStation = () => {
  const [pin, setPin] = useState(storedPin);
  const [unlocked, setUnlocked] = useState(false);
  const [barOpen, setBarOpenState] = useState(null);
  const [error, setError] = useState('');

  // A stored PIN may be outdated (PIN changed in Netlify): check it once before trusting it
  useEffect(() => {
    if (!pin) return;
    checkPin(pin)
      .then(ok => {
        if (ok) setUnlocked(true);
        else { storePin(''); setPin(''); }
      })
      .catch(() => setError('Server not reachable'));
  }, [pin]);

  useEffect(() => {
    if (unlocked) fetchBarState().then(({ open }) => setBarOpenState(open));
  }, [unlocked]);

  const lock = () => { storePin(''); setPin(''); setUnlocked(false); };

  const toggleBar = async () => {
    setError('');
    try {
      const { open } = await setBarOpen(!barOpen, pin);
      setBarOpenState(open);
    } catch (e) {
      if (e.message === 'unauthorized') lock();
      else setError('Could not change the bar state');
    }
  };

  if (!unlocked) {
    return (
      <section id="service_station">
        <PinGate onUnlock={(p) => { setPin(p); setUnlocked(true); }} />
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    );
  }

  return (
    <section id="service_station">
      <div className="toolbar">
        <h1>Service Station</h1>
        <label className={barOpen ? "barSwitch open" : "barSwitch"}>
          <input type="checkbox" checked={barOpen === true} disabled={barOpen === null} onChange={toggleBar} />
          <span>{barOpen ? 'Bar open' : 'Bar closed'}</span>
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
};

export default ServiceStation;
