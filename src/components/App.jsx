import { Loading } from './Loading';
import { Description } from './Description';
import { Toast } from './Toast';
import { Scene } from './Scene';
import { MonumentNav } from './MonumentNav';

export function App() {
  return (
    <>
      <Loading />
      <Description />
      <Toast />
      <MonumentNav />
      <Scene />
    </>
  );
}
