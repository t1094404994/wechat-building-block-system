import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import type { TabBarConfig } from '@repo/shared';
import { navigateToPage } from '../engine/navigation';
import './CustomTabBar.less';

interface CustomTabBarProps {
  tabBar: TabBarConfig;
  currentSlug: string;
  homePageSlug: string;
}

export function CustomTabBar({ tabBar, currentSlug, homePageSlug }: CustomTabBarProps) {
  if (!tabBar.enabled || !tabBar.list.length) return null;

  const currentIndex = tabBar.list.findIndex((item) => item.pageSlug === currentSlug);

  return (
    <View
      className="custom-tab-bar"
      style={{
        backgroundColor: tabBar.backgroundColor,
        borderTopColor: tabBar.borderStyle === 'black' ? '#e5e5e5' : '#fff',
      }}
    >
      {tabBar.list.map((item, index) => {
        const selected = item.pageSlug === currentSlug;
        const color = selected ? tabBar.selectedColor : tabBar.color;
        const icon = selected ? item.selectedIconPath || item.iconPath : item.iconPath;
        return (
          <View
            key={`${item.pageSlug}-${index}`}
            className="custom-tab-bar__item"
            onClick={() => {
              if (item.pageSlug === currentSlug) return;
              const direction =
                currentIndex < 0
                  ? 'none'
                  : index > currentIndex
                    ? 'left'
                    : 'right';
              navigateToPage(item.pageSlug, {
                homePageSlug,
                transition: tabBar.transition || 'fade',
                transitionDuration: tabBar.transitionDuration ?? 280,
                direction,
              });
            }}
          >
            {icon ? (
              <Image className="custom-tab-bar__icon" src={icon} mode="aspectFit" />
            ) : (
              <View
                className="custom-tab-bar__dot"
                style={{ backgroundColor: color }}
              />
            )}
            <Text className="custom-tab-bar__text" style={{ color }}>
              {item.text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
