import { ShieldCheck, X } from "lucide-react";
import "./ModalPrivacidade.css";

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  if (!open) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-label="Diretrizes de Privacidade, LGPD e Escopo do Protótipo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="privacy-modal-title">
            <span className="privacy-modal-icon" aria-hidden="true">
              <ShieldCheck size={18} strokeWidth={1.9} />
            </span>
            <div>
              <h2>Privacidade, LGPD e Governança</h2>
              <p className="sub">
                Princípios de Privacy by Design aplicados ao PontoNexo
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn sm icon-only"
            aria-label="Fechar"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="info-box">
          <strong>1. Dados fictícios e ausência de coleta biométrica</strong>
          <p>
            Nenhuma câmera, leitor biométrico, catraca física ou relógio de
            ponto real é acionado. A etapa de verificação facial do Ponto
            Digital e a leitura da Catraca Biométrica utilizam simulações
            visuais locais, sem capturar imagens ou dados pessoais sensíveis.
          </p>
        </div>

        <div className="info-box">
          <strong>2. Governança de IA e supervisão humana</strong>
          <p>
            O Assistente e os blocos de síntese operacional atuam exclusivamente
            como apoio informativo. O sistema não executa aprovações ou
            rejeições automáticas de justificativas nem toma decisões
            trabalhistas autônomas.
          </p>
        </div>

        <div className="info-box">
          <strong>3. Requisitos para implantação produtiva (LGPD)</strong>
          <p>
            Sistemas de ponto com biometria tratam dados pessoais sensíveis
            (Art. 5º, II e Art. 11 da Lei nº 13.709/2018 — LGPD). Uma operação
            real exige definição de base legal apropriada, autenticação em
            servidor, criptografia, políticas de retenção e homologação técnica
            conforme Portaria MTP nº 671/2021.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn primary" onClick={onClose}>
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
