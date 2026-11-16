import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowUp,
  History,
  MessageSquare,
  Plus,
  RefreshCw,
  Sparkles,
  SquarePen,
  Trash2,
  Wand2,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { useAuth } from '../../src/context/AuthContext';
import {
  apiDeleteStylistConversation,
  apiGetStylistConversation,
  apiGetStylistConversations,
  apiSendStylistMessage,
} from '../../src/services/stylistService';
import {
  StylistConversationSummary,
  StylistMessage,
} from '../../src/types/stylist';
import { SmartOutfitChatCard } from '../../src/components/cards/SmartOutfitChatCard';
import {
  borderRadius,
  colors,
  fonts,
  fontSizes,
  letterSpacing,
  shadows,
  spacing,
} from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SUGGESTED_PROMPTS = [
  'What should I wear today?',
  'Style my beige trousers',
  'Create an Old Money outfit',
  'Suggest a college outfit',
  'Help me match my clothes',
];

export default function StylistChatScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationTitle, setConversationTitle] = useState('Style Consultation');
  const [messages, setMessages] = useState<StylistMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // History Drawer / Modal
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [pastConversations, setPastConversations] = useState<StylistConversationSummary[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const flatListRef = useRef<FlatList<StylistMessage>>(null);

  // Scroll to bottom when message arrives
  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 120);
  };

  const handleStartNewConversation = () => {
    setConversationId(null);
    setConversationTitle('Style Consultation');
    setMessages([]);
    setInputText('');
    setHistoryModalVisible(false);
  };

  const handleOpenHistory = async () => {
    try {
      setLoadingList(true);
      setHistoryModalVisible(true);
      const res = await apiGetStylistConversations();
      if (res.success) {
        setPastConversations(res.conversations);
      }
    } catch (err) {
      console.warn('[StylistChat] Error loading conversations:', err);
    } finally {
      setLoadingList(false);
    }
  };

  const handleSelectConversation = async (id: string) => {
    try {
      setLoadingHistory(true);
      setHistoryModalVisible(false);
      const conv = await apiGetStylistConversation(id);
      setConversationId(conv._id);
      setConversationTitle(conv.title);
      setMessages(conv.messages);
      scrollToBottom();
    } catch (err) {
      console.warn('[StylistChat] Error restoring conversation:', err);
      Alert.alert('Error', 'Unable to load conversation.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleDeleteConversation = (id: string) => {
    Alert.alert(
      'Delete Conversation',
      'Are you sure you want to delete this chat consultation? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiDeleteStylistConversation(id);
              setPastConversations((prev) => prev.filter((c) => c._id !== id));
              if (conversationId === id) {
                handleStartNewConversation();
              }
            } catch (err) {
              console.warn('[StylistChat] Delete error:', err);
              Alert.alert('Error', 'Failed to delete conversation.');
            }
          },
        },
      ]
    );
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = (textToSend || inputText).trim();
    if (!content || isSending) return;

    // Optimistically render User Message
    const tempUserMsg: StylistMessage = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputText('');
    setIsSending(true);
    scrollToBottom();

    try {
      const response = await apiSendStylistMessage({
        message: content,
        conversationId: conversationId || undefined,
      });

      if (response.success) {
        setConversationId(response.conversationId);
        setConversationTitle(response.conversation.title);
        setMessages(response.conversation.messages);
        scrollToBottom();
      }
    } catch (err: any) {
      console.error('[StylistChat] Send error:', err);
      const errorMsg: StylistMessage = {
        _id: `err-${Date.now()}`,
        role: 'assistant',
        content:
          'I apologize, but I encountered a momentary connection issue. Please check your network and try again.',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
      scrollToBottom();
    }
  };

  const formatTimestamp = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const renderMessageItem = ({ item, index }: { item: StylistMessage; index: number }) => {
    const isUser = item.role === 'user';

    return (
      <Animated.View
        entering={FadeInUp.duration(350)}
        style={[
          styles.messageRow,
          isUser ? styles.messageRowUser : styles.messageRowAssistant,
        ]}
      >
        {!isUser && (
          <View style={styles.assistantAvatar}>
            <Sparkles size={14} color={colors.accent} />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser ? styles.bubbleUser : styles.bubbleAssistant,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.messageTextUser : styles.messageTextAssistant,
            ]}
          >
            {item.content}
          </Text>

          {/* Inline Smart Outfit Card */}
          {item.referencedOutfit ? (
            <SmartOutfitChatCard outfit={item.referencedOutfit} />
          ) : null}

          {item.createdAt ? (
            <Text
              style={[
                styles.timestampText,
                isUser ? styles.timestampUser : styles.timestampAssistant,
              ]}
            >
              {formatTimestamp(item.createdAt)}
            </Text>
          ) : null}
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={[styles.headerBar, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.stylistBrandName}>ReWear Stylist</Text>
          <View style={styles.statusRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.statusText}>Online · Capsule AI Stylist</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerIconButton}
            onPress={handleOpenHistory}
            accessibilityLabel="Chat History"
          >
            <History size={18} color={colors.primaryText} />
          </Pressable>

          <Pressable
            style={styles.headerIconButton}
            onPress={handleStartNewConversation}
            accessibilityLabel="New Conversation"
          >
            <SquarePen size={18} color={colors.primaryText} />
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* Messages Stream */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => item._id || `msg-${index}`}
          renderItem={renderMessageItem}
          contentContainerStyle={[
            styles.messagesContent,
            messages.length === 0 && styles.emptyMessagesContent,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.welcomeCard}>
                <View style={styles.welcomeAvatarLarge}>
                  <Sparkles size={24} color={colors.accent} />
                </View>
                <Text style={styles.welcomeTitle}>
                  Hello{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
                </Text>
                <Text style={styles.welcomeSubtitle}>
                  I'm your personal AI stylist. Ask me how to pair items in your wardrobe, what to wear for any occasion, or request an editorial look.
                </Text>
              </View>

              <Text style={styles.suggestedPromptsHeading}>SUGGESTED PROMPTS</Text>
              <View style={styles.promptsContainer}>
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <Pressable
                    key={`p-${idx}`}
                    style={styles.promptChip}
                    onPress={() => handleSendMessage(prompt)}
                  >
                    <Text style={styles.promptChipText}>{prompt}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          ListFooterComponent={
            isSending ? (
              <Animated.View entering={FadeIn.duration(300)} style={styles.typingIndicatorRow}>
                <View style={styles.assistantAvatarSmall}>
                  <Sparkles size={12} color={colors.accent} />
                </View>
                <View style={styles.typingBubble}>
                  <ActivityIndicator size="small" color={colors.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.typingText}>Stylist is curating...</Text>
                </View>
              </Animated.View>
            ) : undefined
          }
        />

        {/* Input Bar */}
        <View style={[styles.inputBarContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask your stylist anything..."
            placeholderTextColor={colors.secondaryText}
            multiline
            maxLength={1000}
          />
          <Pressable
            style={[
              styles.sendButton,
              (!inputText.trim() || isSending) && styles.sendButtonDisabled,
            ]}
            onPress={() => handleSendMessage()}
            disabled={!inputText.trim() || isSending}
          >
            <ArrowUp size={18} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* CONVERSATION HISTORY MODAL */}
      <Modal
        visible={historyModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Consultation History</Text>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setHistoryModalVisible(false)}
            >
              <X size={20} color={colors.primaryText} />
            </Pressable>
          </View>

          {loadingList ? (
            <View style={styles.modalLoading}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <FlatList
              data={pastConversations}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.historyListContent}
              ListHeaderComponent={
                <Pressable
                  style={styles.newChatModalCTA}
                  onPress={handleStartNewConversation}
                >
                  <Plus size={16} color={colors.white} style={{ marginRight: 6 }} />
                  <Text style={styles.newChatModalCTAText}>Start New Consultation</Text>
                </Pressable>
              }
              ListEmptyComponent={
                <View style={styles.modalEmpty}>
                  <MessageSquare size={32} color={colors.accent} style={{ marginBottom: spacing.sm }} />
                  <Text style={styles.modalEmptyTitle}>No Past Consultations</Text>
                  <Text style={styles.modalEmptySub}>Your previous chat sessions will appear here.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <Pressable
                  style={[
                    styles.historyCard,
                    conversationId === item._id && styles.historyCardActive,
                  ]}
                  onPress={() => handleSelectConversation(item._id)}
                >
                  <View style={{ flex: 1, paddingRight: spacing.sm }}>
                    <Text style={styles.historyCardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.lastMessage ? (
                      <Text style={styles.historyCardSnippet} numberOfLines={1}>
                        {item.lastMessage.content}
                      </Text>
                    ) : null}
                    <Text style={styles.historyCardMeta}>
                      {item.messageCount} messages · {new Date(item.updatedAt).toLocaleDateString()}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.historyDeleteBtn}
                    onPress={() => handleDeleteConversation(item._id)}
                  >
                    <Trash2 size={16} color="#C0392B" />
                  </Pressable>
                </Pressable>
              )}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },

  /* Header */
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
  },
  headerTitleGroup: {
    flex: 1,
  },
  stylistBrandName: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    letterSpacing: letterSpacing.tight,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#27AE60',
    marginRight: 4,
  },
  statusText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Messages List */
  messagesContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  emptyMessagesContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  /* Message Rows */
  messageRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
    alignItems: 'flex-end',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAssistant: {
    justifyContent: 'flex-start',
  },
  assistantAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
    marginBottom: 4,
  },
  messageBubble: {
    maxWidth: SCREEN_WIDTH * 0.78,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.lg,
  },
  bubbleUser: {
    backgroundColor: colors.primaryText,
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
    ...shadows.sm,
  },
  messageText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: 20,
  },
  messageTextUser: {
    color: colors.white,
  },
  messageTextAssistant: {
    color: colors.primaryText,
  },
  timestampText: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timestampUser: {
    color: 'rgba(255, 255, 255, 0.65)',
  },
  timestampAssistant: {
    color: colors.secondaryText,
  },

  /* Typing Indicator */
  typingIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  assistantAvatarSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typingText: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
  },

  /* Empty Welcome State */
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  welcomeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    ...shadows.sm,
    width: '100%',
  },
  welcomeAvatarLarge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(180, 154, 122, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  welcomeTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h2,
    color: colors.primaryText,
    marginBottom: spacing.xs,
  },
  welcomeSubtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
  },
  suggestedPromptsHeading: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.secondaryText,
    letterSpacing: letterSpacing.editorial,
    marginBottom: spacing.sm,
    alignSelf: 'flex-start',
  },
  promptsContainer: {
    width: '100%',
    gap: spacing.xs + 2,
  },
  promptChip: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
  },

  /* Input Bar */
  inputBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.primaryText,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryText,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },

  /* History Modal */
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyListContent: {
    padding: spacing.lg,
  },
  newChatModalCTA: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryText,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  newChatModalCTAText: {
    fontFamily: fonts.sans.medium,
    fontSize: fontSizes.bodySmall,
    color: colors.white,
    letterSpacing: letterSpacing.wide,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  historyCardActive: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  historyCardTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: fontSizes.bodyLarge,
    color: colors.primaryText,
    marginBottom: 2,
  },
  historyCardSnippet: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.caption,
    color: colors.secondaryText,
    marginBottom: 4,
  },
  historyCardMeta: {
    fontFamily: fonts.sans.regular,
    fontSize: 9,
    color: colors.accent,
  },
  historyDeleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 240, 240, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalEmpty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  modalEmptyTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: fontSizes.h3,
    color: colors.primaryText,
    marginBottom: spacing.xs,
  },
  modalEmptySub: {
    fontFamily: fonts.sans.regular,
    fontSize: fontSizes.bodySmall,
    color: colors.secondaryText,
  },
});
