import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import LoadingMaster from "../components/LoadingMaster";
import logo from "../assets/logo.png";
import { redefinirSenha, verificarCodigo } from "../services/api";

const LOCKOUT_KEY = "siedro_reset_lockout";
const ATTEMPTS_KEY = "siedro_reset_attempts";
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION_MS = 60 * 60 * 1000;

const getLockoutData = () => {
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const now = Date.now();
    if (now - data.timestamp >= LOCKOUT_DURATION_MS) {
      localStorage.removeItem(LOCKOUT_KEY);
      localStorage.removeItem(ATTEMPTS_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
};

const getAttempts = () => {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return 0;
    return parseInt(raw, 10) || 0;
  } catch {
    return 0;
  }
};

const setAttempts = (count) => {
  localStorage.setItem(ATTEMPTS_KEY, String(count));
};

const setLockout = () => {
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ timestamp: Date.now() }));
};

const ResetPassword = () => {
  const { codigo } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [codeValid, setCodeValid] = useState(false);
  const [codeError, setCodeError] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordErrors, setPasswordErrors] = useState([]);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitMessage, setSubmitMessage] = useState("");

  const passwordRef = useRef(null);

  useEffect(() => {
    validarCodigo();
  }, []);

  const validarCodigo = async () => {
    setLoading(true);

    const lockout = getLockoutData();
    if (lockout) {
      navigate("/failure", { replace: true });
      return;
    }

    try {
      const response = await verificarCodigo(codigo);

      if (response?.valid) {
        setCodeValid(true);
        setCodeError("");

        localStorage.removeItem(ATTEMPTS_KEY);
      } else {
        const currentAttempts = getAttempts() + 1;
        setAttempts(currentAttempts);

        if (currentAttempts >= MAX_ATTEMPTS) {
          setLockout();
          navigate("/failure", { replace: true });
          return;
        }

        const remaining = MAX_ATTEMPTS - currentAttempts;
        setCodeValid(false);
        setCodeError(
          `Código inválido. Você tem mais ${remaining} tentativa${remaining > 1 ? "s" : ""} antes do bloqueio temporário.`,
        );
      }
    } catch {
      setCodeValid(false);
      setCodeError("Erro ao validar o código. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (pwd) => {
    const errors = [];
    if (pwd.length < 8) errors.push("Mínimo de 8 caracteres");
    if (!/[A-Z]/.test(pwd)) errors.push("Pelo menos uma letra maiúscula");
    if (!/[a-z]/.test(pwd)) errors.push("Pelo menos uma letra minúscula");
    if (!/[0-9]/.test(pwd)) errors.push("Pelo menos um número");
    if (!/[!@#$%^&*()_+\-=[\]{};':"|,.<>?/`~]/.test(pwd))
      errors.push("Pelo menos um caractere especial");
    return errors;
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { level: 0, label: "", color: "" };
    const errors = validatePassword(pwd);
    const score = 5 - errors.length;
    if (score <= 1) return { level: 1, label: "Muito fraca", color: "#DC3545" };
    if (score === 2) return { level: 2, label: "Fraca", color: "#FF6B35" };
    if (score === 3) return { level: 3, label: "Média", color: "#FFC107" };
    if (score === 4) return { level: 4, label: "Forte", color: "#0066FF" };
    return { level: 5, label: "Muito forte", color: "#28A745" };
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (value) {
      setPasswordErrors(validatePassword(value));
    } else {
      setPasswordErrors([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validatePassword(password);
    if (errors.length > 0) {
      setPasswordErrors(errors);
      return;
    }

    if (password !== confirmPassword) {
      setSubmitStatus("error");
      setSubmitMessage("As senhas não coincidem.");
      return;
    }

    setSubmitStatus("loading");

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      var response = await redefinirSenha({
        codigo,
        novaSenha: password,
        confirmarSenha: confirmPassword,
      });
      setSubmitStatus("success");
      setSubmitMessage(
        "Senha redefinida com sucesso! Você já pode fazer login no app.",
      );
    } catch {
      setSubmitStatus("error");
      setSubmitMessage("Erro ao redefinir a senha. Tente novamente.");
    }
  };

  const strength = getPasswordStrength(password);
  const passwordsMatch =
    password && confirmPassword && password === confirmPassword;
  const passwordsMismatch = confirmPassword && password !== confirmPassword;

  return (
    <>
      <LoadingMaster start={loading} />

      {!loading && (
        <div className="reset-page">
          <div className="reset-bg-orb reset-bg-orb--1"></div>
          <div className="reset-bg-orb reset-bg-orb--2"></div>

          <div className="reset-container animate-fade-up">
            <div className="reset-card">
              <div className="reset-header">
                <img src={logo} alt="Siedro" className="reset-logo" />
                <h1 className="reset-title">Redefinir Senha</h1>
                <p className="reset-subtitle">
                  {codeValid
                    ? "Crie uma nova senha segura para sua conta Siedro."
                    : "Não foi possível validar seu código de redefinição."}
                </p>
              </div>

              {!codeValid && codeError && (
                <div className="reset-error-banner animate-fade-up">
                  <div className="reset-error-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                  </div>
                  <div className="reset-error-content">
                    <strong>Código inválido</strong>
                    <p>{codeError}</p>
                  </div>
                </div>
              )}

              {codeValid && submitStatus !== "success" && (
                <form className="reset-form" onSubmit={handleSubmit}>
                  <div className="reset-field">
                    <label className="reset-label" htmlFor="password">
                      Nova Senha
                    </label>
                    <div className="reset-input-wrapper">
                      <div className="reset-input-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            x="3"
                            y="11"
                            width="18"
                            height="11"
                            rx="2"
                            ry="2"
                          />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </div>
                      <input
                        ref={passwordRef}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        className={`reset-input ${password ? (passwordErrors.length === 0 ? "valid" : "invalid") : ""}`}
                        placeholder="Digite sua nova senha"
                        value={password}
                        onChange={handlePasswordChange}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="reset-toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Ocultar senha" : "Mostrar senha"
                        }
                      >
                        {showPassword ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="reset-field">
                    <label className="reset-label" htmlFor="confirmPassword">
                      Confirmar Senha
                    </label>
                    <div className="reset-input-wrapper">
                      <div className="reset-input-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                      </div>
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        className={`reset-input ${passwordsMatch ? "valid" : ""} ${passwordsMismatch ? "invalid" : ""}`}
                        placeholder="Confirme sua nova senha"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="reset-toggle-password"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Ocultar senha"
                            : "Mostrar senha"
                        }
                      >
                        {showConfirmPassword ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>

                    {passwordsMismatch && (
                      <p className="reset-field-error animate-fade-up">
                        As senhas não coincidem
                      </p>
                    )}

                    {passwordsMatch && (
                      <p className="reset-field-success animate-fade-up">
                        ✓ As senhas coincidem
                      </p>
                    )}
                  </div>

                  {submitStatus === "error" && (
                    <div className="reset-error-banner small animate-fade-up">
                      <div className="reset-error-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <line x1="15" y1="9" x2="9" y2="15" />
                          <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                      </div>
                      <p>{submitMessage}</p>
                    </div>
                  )}

                  {password && (
                    <div className="reset-password-strength animate-fade-up">
                      <div className="strength-bar">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={`strength-segment ${i <= strength.level ? "active" : ""}`}
                            style={{
                              backgroundColor:
                                i <= strength.level
                                  ? strength.color
                                  : undefined,
                            }}
                          />
                        ))}
                      </div>
                      <span
                        className="strength-label"
                        style={{ color: strength.color }}
                      >
                        {strength.label}
                      </span>
                    </div>
                  )}

                  {password && passwordErrors.length > 0 && (
                    <ul className="reset-requirements">
                      {[
                        {
                          test: password.length >= 8,
                          label: "Mínimo de 8 caracteres",
                        },
                        {
                          test: /[A-Z]/.test(password),
                          label: "Letra maiúscula",
                        },
                        {
                          test: /[a-z]/.test(password),
                          label: "Letra minúscula",
                        },
                        { test: /[0-9]/.test(password), label: "Número" },
                        {
                          test: /[!@#$%^&*()_+\-=[\]{};':"|,.<>?/`~]/.test(
                            password,
                          ),
                          label: "Caractere especial",
                        },
                      ].map((req, i) => (
                        <li
                          key={i}
                          className={`requirement ${req.test ? "met" : "unmet"}`}
                        >
                          <span className="req-icon">
                            {req.test ? (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="12" r="4" />
                              </svg>
                            )}
                          </span>
                          {req.label}
                        </li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="submit"
                    className={`btn btn-primary btn-lg reset-submit ${submitStatus === "loading" ? "loading" : ""}`}
                    disabled={
                      submitStatus === "loading" ||
                      !password ||
                      !confirmPassword ||
                      passwordErrors.length > 0 ||
                      password !== confirmPassword
                    }
                  >
                    {submitStatus === "loading" ? (
                      <>
                        <span className="reset-spinner"></span>
                        Redefinindo...
                      </>
                    ) : (
                      <>
                        Redefinir Senha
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
                      </>
                    )}
                  </button>
                </form>
              )}

              {submitStatus === "success" && (
                <div className="reset-success animate-fade-up">
                  <div className="reset-success-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                  <h2 className="reset-success-title">Senha redefinida!</h2>
                  <p className="reset-success-message">{submitMessage}</p>
                </div>
              )}

              {!codeValid && codeError && (
                <div className="reset-retry-info">
                  <p>
                    Verifique o link que você recebeu por e-mail e tente
                    novamente.
                  </p>
                </div>
              )}
            </div>

            <p className="reset-footer-text">
              © 2026 Siedro. Todos os direitos reservados.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default ResetPassword;
