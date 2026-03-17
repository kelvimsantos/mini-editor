// hooks/useObjectRefs.js
import { useRef } from 'react';

export const useObjectRefs = () => {
  const refs = useRef({});
  const getRef = (id) => refs.current[id];
  const setRef = (id, ref) => { refs.current[id] = ref; };
  return { getRef, setRef };
};