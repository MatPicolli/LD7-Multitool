import { invoke } from "@tauri-apps/api/core";
import type { ModuloId } from "./modulos";

export interface Pendencia {
  modulo: ModuloId;
  frase: string;
  valor: string | null;
  tom: "perigo" | "aviso";
  acao: string;
}

export interface Inicio {
  pendencias: Pendencia[];
  falhas: string[];
}

export const pendenciasInicio = () => invoke<Inicio>("pendencias_inicio");
export const caminhoDados = () => invoke<string>("caminho_dados");
