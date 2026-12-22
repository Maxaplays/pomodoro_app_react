import { useEffect, useState } from "react";
import "./App.css";

function App() {
  type TimerMode = "focus" | "shortBreak" | "longBreak";
  const timerDurations = {
    focus: 0.1 * 60,
    shortBreak: 0.15 * 60,
    longBreak: 0.15 * 60,
  };
  const phases = [0, 1, 2, 3, 4, 5, 6];
  const [completedPhases, setCompletedPhases] = useState(0);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timerDurations["focus"]);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [endTime, setEndTime] = useState<number | null>(null);

  const duration = timerDurations[mode];
  const progress = duration > 0 ? (timeLeft / duration) * 100 : 0;
  const playNotification = () => {
    if (mode === "focus") {
      const audio = new Audio("/break.mp3");
      audio.volume = 0.5;
      audio.play();
    } else {
      const audio = new Audio("/start.mp3");
      audio.volume = 0.2;
      audio.play();
    }
  };

  useEffect(() => {
    if (!isRunning || endTime === null) return;

    const interval = setInterval(() => {
      const remaining = Math.max(Math.ceil((endTime - Date.now()) / 1000), 0);

      setTimeLeft(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, endTime]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setCompletedPhases((prev) => prev + 1);
      playNotification();
      if (mode === "focus") {
        setCompletedSessions((prev) => prev + 1);
        handleModeChange(completedSessions === 3 ? "longBreak" : "shortBreak");
      } else if (mode === "shortBreak") {
        handleModeChange("focus");
      } else if (mode === "longBreak") {
        setCompletedPhases(0);
        setCompletedSessions(0);
        handleModeChange("focus");
      }
    }
  }, [timeLeft, isRunning, mode, completedSessions]);

  const handleStart = () => {
    setEndTime(Date.now() + timeLeft * 1000);
    setIsRunning(true);
  };
  const handlePause = () => {
    setIsRunning(false);
  };
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(duration);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(timerDurations[newMode]);
  };

  return (
    <>
      <div className="pomoPhaseContainer">
        <div className="pomoPhase">
          {phases.map((phase) => (
            <div
              key={phase}
              className={`phaseSegment ${
                phase < completedPhases
                  ? "completed"
                  : phase === completedPhases && mode !== "longBreak"
                    ? "active"
                    : ""
              }`}
            ></div>
          ))}
        </div>
      </div>
      <div className="timerContainer">
        <div
          className="timeCircle"
          style={{
            background: `conic-gradient(#4f46e5 ${progress}%, #7fd3ba 0)`,
          }}
        >
          <div className="timerText">{formatTime(timeLeft)}</div>
        </div>
      </div>
      <div>
        {!isRunning ? (
          <button className="initialActionsButton" onClick={handleStart}>
            Start
          </button>
        ) : (
          <button className="initialActionsButton" onClick={handlePause}>
            Pause
          </button>
        )}
        <button className="initialActionsButton" onClick={handleReset}>
          Reset
        </button>
      </div>
      <div className="breakButtonsContainer">
        <button
          className="breakButton"
          onClick={() => handleModeChange("shortBreak")}
        >
          Short Break
        </button>
        <button
          className="breakButton"
          onClick={() => handleModeChange("longBreak")}
        >
          Long Break
        </button>
      </div>
    </>
  );
}

export default App;
