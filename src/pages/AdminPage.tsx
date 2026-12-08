import { useEffect, useState } from "react";
import { useAuth } from "../auth/useAuth";
import { approveDriver, getPendingDrivers, rejectDriver } from "../lib/drivers";
import { describeError } from "../lib/errors";
import type { PendingDriver } from "../lib/types";
import "./DriverPage.css";
import "./AdminPage.css";

export default function AdminPage() {
  const { profile, logout } = useAuth();

  const [drivers, setDrivers] = useState<PendingDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const list = await getPendingDrivers();
        if (active) {
          setDrivers(list);
          setError(null);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(describeError(err, "Could not load the pending drivers."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function decide(driver: PendingDriver, approve: boolean) {
    if (workingId !== null) {
      return;
    }
    setWorkingId(driver.userId);
    setError(null);
    try {
      if (approve) {
        await approveDriver(driver.userId);
      } else {
        await rejectDriver(driver.userId);
      }
      setDrivers((current) => current.filter((d) => d.userId !== driver.userId));
    } catch (err) {
      console.error(err);
      setError(describeError(err, "Could not update this driver."));
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <div className="admin-page">
      <header className="page-header">
        <h1>Taxi admin</h1>
        <div className="page-header-user">
          <span>Hello, {profile?.fullName ?? "there"}</span>
          <button type="button" className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="admin-content">
        <section className="panel-card">
          <div className="panel-title-row">
            <h2>Drivers waiting for approval</h2>
            <button type="button" className="secondary-button" onClick={() => setReloadKey((k) => k + 1)}>
              Refresh
            </button>
          </div>

          {error !== null && <p className="error-message">{error}</p>}
          {loading && <p className="subtitle">Loading...</p>}
          {!loading && error === null && drivers.length === 0 && (
            <p className="subtitle">No driver is waiting for approval.</p>
          )}

          <ul className="pending-list">
            {drivers.map((d) => (
              <li key={d.userId} className="pending-item">
                <div>
                  <strong>{d.fullName}</strong>
                  <div className="subtitle">{d.email}</div>
                  <div className="subtitle">
                    {d.phone} - Licence {d.licenceNumber}
                  </div>
                  <div className="subtitle">Registered {new Date(d.registeredAt).toLocaleDateString()}</div>
                </div>
                <div className="button-row">
                  <button
                    type="button"
                    className="submit-button"
                    disabled={workingId !== null}
                    onClick={() => void decide(d, true)}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={workingId !== null}
                    onClick={() => void decide(d, false)}
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
