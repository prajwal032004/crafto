'use client';
import { Component, type ReactNode } from 'react';
/** If a 3D scene fails for any reason, the still image underneath stays and the page carries on. */
export default class Safe extends Component<{ children: ReactNode; onFail?: () => void }, { bad: boolean }> {
  state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: unknown) { console.warn('3D view unavailable, showing the still image.', e); this.props.onFail?.(); } render() { return this.state.bad ? null : this.props.children; }
}
