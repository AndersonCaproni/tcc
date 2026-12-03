import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import LoadingMaster from "../components/LoadingMaster";
import logo from "../assets/logo.png";

const LOCKOUT_KEY = "siedro_reset_lockout";
const ATTEMPTS_KEY = "siedro_reset_attempts";
const LOCKOUT_DURATION_MS = 60 * 60 * 1000;

const Failure = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [remainingTime, setRemainingTime] = useState(null);
    const [lockoutExpired, setLockoutExpired] = useState(false);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await new Promise((resolve) => setTimeout(resolve, 1500));
            calculateRemaining();
            setLoading(false);
        };
        init();
    }, []);

    useEffect(() => {
        if (loading) return;

        const interval = setInterval(() => {
            calculateRemaining();
        }, 1000);

        return () => clearInterval(interval);
    }, [loading]);

    const calculateRemaining = () => {
        try {
            const raw = localStorage.getItem(LOCKOUT_KEY);
            if (!raw) {
                setLockoutExpired(true);
                setRemainingTime(null);
                return;
            }
            const data = JSON.parse(raw);
            const elapsed = Date.now() - data.timestamp;
            const remaining = LOCKOUT_DURATION_MS - elapsed;

            if (remaining <= 0) {
                localStorage.removeItem(LOCKOUT_KEY);
                localStorage.removeItem(ATTEMPTS_KEY);
                setLockoutExpired(true);
                setRemainingTime(null);
            } else {
                setLockoutExpired(false);
                setRemainingTime(remaining);
            }
        } catch {
            setLockoutExpired(true);
        }
    };

    const formatTime = (ms) => {
        if (!ms || ms <= 0) return "00:00:00";
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    };

    const handleTryAgain = () => {
        localStorage.removeItem(LOCKOUT_KEY);
        localStorage.removeItem(ATTEMPTS_KEY);
        navigate("/");
    };

    return (
        <>
            <LoadingMaster start={loading} />

            {!loading && (
                <div className="failure-page">
                    <div className="failure-bg-orb failure-bg-orb--1"></div>
                    <div className="failure-bg-orb failure-bg-orb--2"></div>

                    <div className="failure-container animate-fade-up">
                        <div className="failure-card">

                            <div className="failure-icon-container">
                                <div className="failure-icon-ring">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                </div>
                            </div>

                            <h1 className="failure-title">Acesso Temporariamente Bloqueado</h1>
                            <p className="failure-subtitle">
                                Detectamos múltiplas tentativas inválidas de redefinição de senha.
                                Por segurança, o acesso a esta funcionalidade foi bloqueado temporariamente.
                            </p>

                            {!lockoutExpired && remainingTime && (
                                <div className="failure-timer-section">
                                    <p className="failure-timer-label">Tempo restante para nova tentativa:</p>
                                    <div className="failure-timer">
                                        {formatTime(remainingTime).split(":").map((unit, i) => (
                                            <div key={i} className="failure-timer-unit">
                                                <span className="failure-timer-value">{unit}</span>
                                                <span className="failure-timer-suffix">
                                                    {i === 0 ? "horas" : i === 1 ? "min" : "seg"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {lockoutExpired && (
                                <div className="failure-expired animate-fade-up">
                                    <div className="failure-expired-badge">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        Bloqueio expirado
                                    </div>
                                    <p>O período de bloqueio foi encerrado. Você já pode solicitar um novo link de redefinição.</p>
                                    <button className="btn btn-primary btn-lg failure-retry-btn" onClick={handleTryAgain}>
                                        Voltar à página inicial
                                        <svg
                                            className="btn-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M5 12h14M12 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            )}

                            <div className="failure-tips">
                                <h3>Dicas de segurança</h3>
                                <ul>
                                    <li>
                                        <span className="failure-tip-icon">🔗</span>
                                        Verifique se o link recebido por e-mail está correto
                                    </li>
                                    <li>
                                        <span className="failure-tip-icon">📧</span>
                                        Solicite um novo link de redefinição pelo aplicativo
                                    </li>
                                    <li>
                                        <span className="failure-tip-icon">🛡️</span>
                                        Nunca compartilhe seu link de redefinição com terceiros
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <p className="failure-footer-text">
                            © 2026 Siedro. Todos os direitos reservados.
                        </p>
                    </div>
                </div>
            )}
        </>
    );
};

export default Failure;