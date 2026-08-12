import { createContext, useContext, type PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

const StackContentTopInsetContext = createContext(0);

export type StackContentInsetProviderProps = PropsWithChildren<{
  topInset: number;
}>;

export function StackContentInsetProvider({
  children,
  topInset,
}: StackContentInsetProviderProps) {
  return (
    <StackContentTopInsetContext.Provider value={topInset}>
      {children}
    </StackContentTopInsetContext.Provider>
  );
}

/** 스크롤 콘텐츠가 아닌 일반 스택 화면의 공통 본문 영역. */
export function StackScreen({ style, ...props }: ViewProps) {
  const topInset = useStackContentTopInset();

  return <View {...props} style={[styles.screen, { paddingTop: topInset }, style]} />;
}

/** ScrollView·WebView 내부의 최초 콘텐츠 위치에 적용할 공통 상단 inset. */
export function useStackContentTopInset() {
  return useContext(StackContentTopInsetContext);
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
