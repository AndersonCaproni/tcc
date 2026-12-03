import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { Asset } from 'expo-asset';

const ARQUIVOS = {
    clique: require('../../assets/sons/clique.wav'),
    selecao: require('../../assets/sons/selecao.wav'),
    voltar: require('../../assets/sons/voltar.wav'),
    bloqueado: require('../../assets/sons/bloqueado.wav'),
    aviso: require('../../assets/sons/aviso.wav'),
    acerto: require('../../assets/sons/acerto.wav'),
    erro: require('../../assets/sons/erro.wav'),
    estrela1: require('../../assets/sons/estrela1.wav'),
    estrela2: require('../../assets/sons/estrela2.wav'),
    estrela3: require('../../assets/sons/estrela3.wav'),
    nivel: require('../../assets/sons/nivel.wav'),
    trilha: require('../../assets/sons/trilha.wav'),
    pulo: require('../../assets/sons/pulo.wav'),
    desbloqueio: require('../../assets/sons/desbloqueio.wav'),
};

const VOLUME = {
    clique: 0.45, selecao: 0.4, voltar: 0.45, bloqueado: 0.6, aviso: 0.55,
    acerto: 0.8, erro: 0.7, estrela1: 0.7, estrela2: 0.7, estrela3: 0.7,
    nivel: 0.85, trilha: 0.9, pulo: 0.55, desbloqueio: 0.75,
};

const CHAVE = '@siedro_sons';
const WEB = Platform.OS === 'web';

let ativo = true;
const ouvintes = new Set();
const ultimoToque = {};

let contexto = null;
const brutos = {};
const buffers = {};

function criarContexto() {
    if (contexto) return contexto;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try { contexto = new AC(); } catch (e) { contexto = null; }
    return contexto;
}

function bufferWeb(nome) {
    if (!buffers[nome]) {
        buffers[nome] = brutos[nome].then((dados) => new Promise((ok, falha) => {
            contexto.decodeAudioData(dados.slice(0), ok, falha);
        }));
        buffers[nome].catch(() => { delete buffers[nome]; });
    }
    return buffers[nome];
}

function prepararWeb() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    Object.keys(ARQUIVOS).forEach((nome) => {
        brutos[nome] = fetch(Asset.fromModule(ARQUIVOS[nome]).uri).then((r) => r.arrayBuffer());
        brutos[nome].catch(() => {});
    });

    const destravar = () => {
        const c = criarContexto();
        if (!c) return;
        if (c.state !== 'running') c.resume().catch(() => {});
        Object.keys(ARQUIVOS).forEach(bufferWeb);
    };
    ['pointerdown', 'touchend', 'keydown'].forEach((evento) => {
        document.addEventListener(evento, destravar, { capture: true, passive: true });
    });
}

async function tocarWeb(nome) {
    const c = contexto;
    if (!c || !brutos[nome]) return;
    const pedido = Date.now();
    const buffer = await bufferWeb(nome);
    if (c.state !== 'running') {
        await Promise.race([c.resume(), new Promise((ok) => setTimeout(ok, 250))]);
    }
    if (c.state !== 'running' || Date.now() - pedido > 300) return;
    const fonte = c.createBufferSource();
    const ganho = c.createGain();
    fonte.buffer = buffer;
    ganho.gain.value = VOLUME[nome] ?? 0.7;
    fonte.connect(ganho);
    ganho.connect(c.destination);
    fonte.start();
}

const nativos = {};

function somNativo(nome) {
    if (!nativos[nome]) {
        nativos[nome] = Audio.Sound.createAsync(ARQUIVOS[nome], { volume: VOLUME[nome] ?? 0.7, shouldPlay: false })
            .then(({ sound }) => sound);
        nativos[nome].catch(() => { delete nativos[nome]; });
    }
    return nativos[nome];
}

async function prepararNativo() {
    try {
        await Audio.setAudioModeAsync({
            playsInSilentModeIOS: false,
            interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
            interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
            shouldDuckAndroid: true,
            staysActiveInBackground: false,
        });
    } catch (e) {}
    Object.keys(ARQUIVOS).forEach(somNativo);
}

async function tocarNativo(nome) {
    const sound = await somNativo(nome);
    await sound.replayAsync();
}

let preparado = false;

export async function prepararSons() {
    if (preparado) return;
    preparado = true;
    try {
        const salvo = await AsyncStorage.getItem(CHAVE);
        if (salvo === 'off') definirAtivo(false, false);
    } catch (e) {}
    if (WEB) prepararWeb();
    else prepararNativo();
}

export function som(nome) {
    if (!ativo || !ARQUIVOS[nome]) return;
    const agora = Date.now();
    if (agora - (ultimoToque[nome] || 0) < 60) return;
    ultimoToque[nome] = agora;
    (WEB ? tocarWeb(nome) : tocarNativo(nome)).catch(() => {});
}

export function somDepois(nome, ms) {
    const timer = setTimeout(() => som(nome), ms);
    return () => clearTimeout(timer);
}

function definirAtivo(valor, salvar = true) {
    ativo = valor;
    ouvintes.forEach((f) => f(valor));
    if (salvar) AsyncStorage.setItem(CHAVE, valor ? 'on' : 'off').catch(() => {});
}

export function useEfeitosSonoros() {
    const [valor, setValor] = useState(ativo);
    useEffect(() => {
        setValor(ativo);
        ouvintes.add(setValor);
        return () => { ouvintes.delete(setValor); };
    }, []);
    const alterar = (novo) => {
        definirAtivo(novo);
        if (novo) som('selecao');
    };
    return [valor, alterar];
}
