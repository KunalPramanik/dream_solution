import 'dart:convert';
import 'package:uuid/uuid.dart';

enum OutboxStatus { pending, syncing, synced, failed }

class OutboxEvent {
  final String id;
  final String eventType;
  final String payloadJson;
  final DateTime createdAt;
  OutboxStatus status;
  int retryCount;
  String? lastError;

  OutboxEvent({
    required this.id,
    required this.eventType,
    required this.payloadJson,
    required this.createdAt,
    this.status = OutboxStatus.pending,
    this.retryCount = 0,
    this.lastError,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'eventType': eventType,
      'payload': jsonDecode(payloadJson),
      'createdAt': createdAt.toIso8601String(),
      'status': status.name,
      'retryCount': retryCount,
    };
  }
}

/// Offline FIFO Outbox Queue Manager
/// Implements idempotent sync with /api/v1/deployments/sync
class OfflineOutboxManager {
  final List<OutboxEvent> _queue = [];

  List<OutboxEvent> get pendingEvents =>
      _queue.where((e) => e.status == OutboxStatus.pending).toList();

  List<OutboxEvent> get allEvents => List.unmodifiable(_queue);

  /// Enqueues a new field action (attendance check-in, expense submit, fault report)
  OutboxEvent enqueue({
    required String eventType,
    required Map<String, dynamic> payload,
  }) {
    final event = OutboxEvent(
      id: const Uuid().v4(),
      eventType: eventType,
      payloadJson: jsonEncode(payload),
      createdAt: DateTime.now().toUtc(),
      status: OutboxStatus.pending,
    );
    _queue.add(event);
    return event;
  }

  /// Prepares an idempotent batch payload for server synchronization
  Map<String, dynamic> prepareSyncBatch() {
    final batch = pendingEvents;
    for (final event in batch) {
      event.status = OutboxStatus.syncing;
    }

    return {
      'batchId': const Uuid().v4(),
      'timestamp': DateTime.now().toUtc().toIso8601String(),
      'events': batch.map((e) => e.toMap()).toList(),
    };
  }

  /// Marks batch items as synced following 200 OK from server
  void acknowledgeSyncSuccess(List<String> eventIds) {
    for (final id in eventIds) {
      final match = _queue.firstWhere((e) => e.id == id, orElse: () => OutboxEvent(
        id: '', eventType: '', payloadJson: '{}', createdAt: DateTime.now()
      ));
      if (match.id.isNotEmpty) {
        match.status = OutboxStatus.synced;
      }
    }
  }

  /// Marks failed sync attempts and triggers backoff
  void recordSyncFailure(String errorMessage) {
    for (final event in _queue.where((e) => e.status == OutboxStatus.syncing)) {
      event.status = OutboxStatus.failed;
      event.retryCount++;
      event.lastError = errorMessage;
    }
  }

  /// Serializes outbox events to JSON for persistent SQLite/file storage across restarts
  String exportJson() {
    return jsonEncode(_queue.map((e) => e.toMap()).toList());
  }

  /// Restores persisted outbox events on app startup
  void restoreFromJson(String rawJson) {
    if (rawJson.trim().isEmpty) return;
    final decoded = jsonDecode(rawJson);
    if (decoded is! List) return;
    _queue.clear();
    for (final item in decoded) {
      if (item is Map<String, dynamic>) {
        _queue.add(OutboxEvent(
          id: item['id']?.toString() ?? const Uuid().v4(),
          eventType: item['eventType']?.toString() ?? 'UNKNOWN',
          payloadJson: jsonEncode(item['payload'] ?? {}),
          createdAt: DateTime.tryParse(item['createdAt']?.toString() ?? '') ?? DateTime.now().toUtc(),
          status: OutboxStatus.values.firstWhere(
            (s) => s.name == item['status'],
            orElse: () => OutboxStatus.pending,
          ),
          retryCount: (item['retryCount'] as num?)?.toInt() ?? 0,
        ));
      }
    }
  }
}
