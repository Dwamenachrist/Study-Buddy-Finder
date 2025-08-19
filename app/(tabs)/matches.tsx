import React, { useState } from 'react';
import { View, ScrollView, TextInput, Pressable, StatusBar } from 'react-native';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Chip } from '~/components/Chip';
import { Section } from '~/components/Section';
import { useColorScheme } from '~/lib/useColorScheme';
import { COURSE_COLORS } from '~/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type Partner = { 
  id: string; 
  name: string; 
  year: string; 
  department: string;
  tags: string[]; 
  online?: boolean;
  preference: string;
  matchScore?: number;
};

const SAMPLE_PARTNERS: Partner[] = [
  { 
    id: '1', 
    name: 'Michael Owusu', 
    year: '3rd Year', 
    department: 'Computer Science',
    tags: ['DCIT 302', 'DCIT 301'], 
    online: true,
    preference: 'Group Study, Library',
    matchScore: 95
  },
  { 
    id: '2', 
    name: 'Jennifer Boateng', 
    year: '3rd Year', 
    department: 'Computer Science',
    tags: ['DCIT 301', 'DCIT 303'],
    preference: 'One-on-One, Online',
    matchScore: 88
  },
  { 
    id: '3', 
    name: 'David Mensah', 
    year: '3rd Year', 
    department: 'Computer Science',
    tags: ['DCIT 302'],
    online: true,
    preference: 'Library, Quiet Study',
    matchScore: 82
  },
];

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

export default function MatchesTab() {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'match' | 'recent' | 'online'>('match');

  const filteredPartners = SAMPLE_PARTNERS.filter((partner) =>
    (partner.name + ' ' + partner.year + ' ' + partner.department + ' ' + partner.tags.join(' ')).toLowerCase().includes(query.toLowerCase()) &&
    (activeFilters.length === 0 || activeFilters.some((filter) => 
      partner.tags.some((tag) => tag.toLowerCase().includes(filter.toLowerCase())) ||
      partner.preference.toLowerCase().includes(filter.toLowerCase()) ||
      partner.year.toLowerCase().includes(filter.toLowerCase())
    ))
  );

  const sortedPartners = [...filteredPartners].sort((a, b) => {
    switch (sortBy) {
      case 'match': return (b.matchScore || 0) - (a.matchScore || 0);
      case 'online': return (b.online ? 1 : 0) - (a.online ? 1 : 0);
      case 'recent': return a.name.localeCompare(b.name); // Placeholder sort
      default: return 0;
    }
  });

  const toggleFilter = (filter: string) => 
    setActiveFilters((prev) => 
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View style={{ 
          paddingHorizontal: 20, 
          paddingTop: 60, 
          paddingBottom: 20, 
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.grey6,
        }}>
          <Text variant="title2" className="font-bold mb-2" style={{ color: colors.foreground }}>
            Find Study Partners
          </Text>
          <Text variant="subhead" color="tertiary">
            Discover students who share your courses and study preferences
          </Text>
        </View>

        <View style={{ padding: 20 }}>
          {/* Enhanced Search Bar */}
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            backgroundColor: colors.card, 
            borderRadius: 16, 
            borderWidth: 1, 
            borderColor: colors.grey6, 
            paddingHorizontal: 16, 
            height: 52,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
            marginBottom: 20
          }}>
            <Ionicons name="search-outline" color={colors.grey} size={20} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search for study partners..."
              placeholderTextColor={colors.grey}
              style={{ flex: 1, marginLeft: 12, color: colors.foreground, fontSize: 16 }}
            />
            <Pressable 
              accessibilityRole="button"
              style={{ padding: 8, borderRadius: 8 }}
            >
              <Ionicons name="options-outline" color={colors.grey} size={20} />
            </Pressable>
          </View>

          {/* Active Filters Section */}
          <Section title="Active Filters">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {['DCIT 302', 'Group Study', '3rd Year', 'Online Study', 'Library'].map((filter) => (
                <Chip 
                  key={filter} 
                  label={filter} 
                  selected={activeFilters.includes(filter)} 
                  onPress={() => toggleFilter(filter)} 
                />
              ))}
              {activeFilters.length > 0 && (
                <Pressable 
                  onPress={() => setActiveFilters([])} 
                  style={{ 
                    backgroundColor: '#ff4757', 
                    paddingVertical: 8, 
                    paddingHorizontal: 12, 
                    borderRadius: 16,
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Text className="text-white font-semibold">Clear All</Text>
                </Pressable>
              )}
            </View>
          </Section>

          {/* Results Header with Sort Options */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: 16 
          }}>
            <View>
              <Text variant="title3" className="font-bold" style={{ color: colors.foreground }}>
                Study Partners ({sortedPartners.length})
              </Text>
              <Text variant="caption1" color="tertiary">
                {sortedPartners.filter(p => p.online).length} online now
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[
                { key: 'match', label: 'Best Match', icon: 'star-outline' },
                { key: 'recent', label: 'Recent', icon: 'time-outline' },
                { key: 'online', label: 'Online', icon: 'radio-outline' }
              ].map((sort) => (
                <Pressable 
                  key={sort.key}
                  onPress={() => setSortBy(sort.key as any)}
                  style={{ 
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    borderWidth: 1, 
                    borderColor: sortBy === sort.key ? colors.primary : colors.grey6, 
                    borderRadius: 12, 
                    paddingHorizontal: 10, 
                    paddingVertical: 6, 
                    backgroundColor: sortBy === sort.key ? colors.primary : colors.card 
                  }}
                >
                  <Ionicons 
                    name={sort.icon as any} 
                    size={14} 
                    color={sortBy === sort.key ? '#fff' : colors.foreground} 
                  />
                  <Text 
                    variant="caption1" 
                    style={{ 
                      color: sortBy === sort.key ? '#fff' : colors.foreground,
                      fontWeight: '600'
                    }}
                  >
                    {sort.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Partner Cards */}
          <View style={{ gap: 12 }}>
            {sortedPartners.map((partner) => (
              <PartnerCard 
                key={partner.id} 
                partner={partner} 
                onChat={() => router.push('/(tabs)/chat')} 
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function PartnerCard({ partner, onChat }: { partner: Partner; onChat: () => void }) {
  const { colors, colorScheme } = useColorScheme();
  
  return (
    <View style={{ 
      backgroundColor: colors.card, 
      borderRadius: 16, 
      padding: 16, 
      borderWidth: 1, 
      borderColor: colors.grey6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        {/* Avatar with Online Status */}
        <View style={{ position: 'relative' }}>
          <View style={{ 
            width: 56, 
            height: 56, 
            borderRadius: 28, 
            backgroundColor: colors.primary, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <Text variant="title3" className="text-white font-bold">
              {getInitials(partner.name)}
            </Text>
          </View>
          {partner.online && (
            <View style={{ 
              position: 'absolute', 
              bottom: 2, 
              right: 2, 
              width: 18, 
              height: 18, 
              borderRadius: 9, 
              backgroundColor: '#16a34a', 
              borderWidth: 3, 
              borderColor: colors.card,
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' }} />
            </View>
          )}
        </View>
        
        {/* Partner Info */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
              {partner.name}
            </Text>
            {partner.matchScore && (
              <View style={{ 
                backgroundColor: colors.primary + '20', 
                paddingHorizontal: 6, 
                paddingVertical: 2, 
                borderRadius: 8 
              }}>
                <Text variant="caption2" style={{ color: colors.primary, fontWeight: '700' }}>
                  {partner.matchScore}% match
                </Text>
              </View>
            )}
          </View>
          
          <Text variant="caption1" color="tertiary" className="mb-2">
            {partner.year} • {partner.department}
          </Text>
          
          {/* Course Tags */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {partner.tags.map((course) => (
              <View key={course} style={{ 
                paddingVertical: 3, 
                paddingHorizontal: 8, 
                borderRadius: 12, 
                backgroundColor: colorScheme === 'dark' 
                  ? (COURSE_COLORS[course]?.dark || colors.primary)
                  : (COURSE_COLORS[course]?.light || colors.primary)
              }}>
                <Text variant="caption2" className="text-white font-semibold">{course}</Text>
              </View>
            ))}
          </View>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="heart-outline" size={14} color={colors.grey} />
            <Text variant="caption1" color="tertiary">Prefers: {partner.preference}</Text>
          </View>
        </View>
        
        {/* Action Buttons */}
        <View style={{ gap: 8, alignItems: 'flex-end' }}>
          <Pressable 
            onPress={onChat}
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
            accessibilityLabel="Chat"
          >
            <Ionicons name="chatbubble-outline" color={colors.primary} size={20} />
          </Pressable>
          <Button variant="primary" className="px-4 py-2 rounded-xl">
            <Text className="text-white font-semibold">Invite</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}


