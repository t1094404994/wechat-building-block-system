import React, { useEffect } from 'react'
import { useDidShow, useDidHide } from '@tarojs/taro'
import { AppConfigProvider } from './engine/AppConfigProvider'
import './app.less'

function App(props: { children: React.ReactNode }) {
  useEffect(() => {})

  useDidShow(() => {})
  useDidHide(() => {})

  return (
    <AppConfigProvider>
      {props.children}
    </AppConfigProvider>
  )
}

export default App
