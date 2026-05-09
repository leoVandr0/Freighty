export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = "shipper" | "driver" | "admin";
export type KycStatus = "pending" | "approved" | "rejected" | "not_submitted";
export type LoadStatus = "draft" | "open" | "bidding" | "assigned" | "in_transit" | "delivered" | "cancelled" | "disputed";
export type BidStatus = "pending" | "accepted" | "rejected" | "withdrawn" | "expired";
export type DeliveryStatus = "pending" | "driver_assigned" | "pickup_en_route" | "at_pickup" | "in_transit" | "at_dropoff" | "delivered" | "failed";
export type PaymentStatus = "pending" | "held" | "released" | "refunded" | "failed";
export type CargoType = "general" | "refrigerated" | "hazardous" | "oversized" | "livestock" | "vehicles" | "construction" | "electronics" | "furniture" | "other";
export type TrailerType = "flatbed" | "enclosed" | "refrigerated" | "tanker" | "lowboy" | "step_deck" | "double_drop" | "other";
export type UrgencyLevel = "standard" | "express" | "urgent";
export type DisputeStatus = "open" | "under_review" | "resolved_shipper" | "resolved_driver" | "closed";
export type PaymentMethodType = "ecocash" | "omari" | "cash_on_delivery";
export type PaymentMethodVerificationStatus = "pending" | "verified" | "rejected";
export type NotificationType = "bid_received" | "bid_accepted" | "bid_rejected" | "load_assigned" | "driver_en_route" | "driver_arrived" | "delivery_completed" | "payment_released" | "kyc_approved" | "kyc_rejected" | "new_message" | "dispute_opened" | "dispute_resolved" | "system";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          selfie_url: string | null;
          kyc_status: "not_submitted" | "pending" | "approved" | "rejected";
          kyc_notes: string | null;
          role: UserRole;
          is_active: boolean;
          is_verified: boolean;
          payment_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string; email: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      drivers: {
        Row: {
          id: string;
          profile_id: string;
          kyc_status: KycStatus;
          license_number: string | null;
          license_url: string | null;
          license_expiry: string | null;
          id_document_url: string | null;
          selfie_url: string | null;
          truck_photo_urls: string[];
          kyc_reviewed_at: string | null;
          kyc_reviewer_id: string | null;
          kyc_notes: string | null;
          is_online: boolean;
          current_lat: number | null;
          current_lng: number | null;
          last_location_at: string | null;
          rating: number;
          total_trips: number;
          total_earnings: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["drivers"]["Row"]> & { profile_id: string };
        Update: Partial<Database["public"]["Tables"]["drivers"]["Row"]>;
      };
      trucks: {
        Row: {
          id: string;
          driver_id: string;
          make: string;
          model: string;
          year: number;
          plate_number: string;
          trailer_type: TrailerType;
          max_weight_kg: number;
          length_m: number | null;
          width_m: number | null;
          height_m: number | null;
          photo_url: string | null;
          insurance_url: string | null;
          registration_url: string | null;
          is_active: boolean;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["trucks"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["trucks"]["Row"]>;
      };
      loads: {
        Row: {
          id: string;
          shipper_id: string;
          title: string;
          description: string | null;
          cargo_type: CargoType;
          trailer_type: TrailerType | null;
          weight_kg: number;
          length_m: number | null;
          width_m: number | null;
          height_m: number | null;
          urgency: UrgencyLevel;
          pickup_address: string;
          pickup_city: string;
          pickup_state: string | null;
          pickup_country: string;
          pickup_lat: number;
          pickup_lng: number;
          pickup_date: string;
          pickup_instructions: string | null;
          dropoff_address: string;
          dropoff_city: string;
          dropoff_state: string | null;
          dropoff_country: string;
          dropoff_lat: number;
          dropoff_lng: number;
          dropoff_date: string | null;
          dropoff_instructions: string | null;
          distance_km: number | null;
          budget_min: number | null;
          budget_max: number | null;
          final_price: number | null;
          status: LoadStatus;
          assigned_driver_id: string | null;
          assigned_truck_id: string | null;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["loads"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["loads"]["Row"]>;
      };
      bids: {
        Row: {
          id: string;
          load_id: string;
          driver_id: string;
          truck_id: string;
          amount: number;
          message: string | null;
          eta_hours: number | null;
          status: BidStatus;
          responded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["bids"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["bids"]["Row"]>;
      };
      deliveries: {
        Row: {
          id: string;
          load_id: string;
          bid_id: string | null;
          driver_id: string;
          truck_id: string;
          shipper_id: string;
          status: DeliveryStatus;
          pickup_code: string | null;
          dropoff_code: string | null;
          driver_lat: number | null;
          driver_lng: number | null;
          last_location_at: string | null;
          eta_minutes: number | null;
          started_at: string | null;
          picked_up_at: string | null;
          delivered_at: string | null;
          distance_actual_km: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["deliveries"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["deliveries"]["Row"]>;
      };
      tracking_locations: {
        Row: {
          id: string;
          delivery_id: string;
          driver_id: string;
          lat: number;
          lng: number;
          speed_kmh: number | null;
          heading: number | null;
          accuracy_m: number | null;
          recorded_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tracking_locations"]["Row"], "id" | "recorded_at">;
        Update: never;
      };
      payments: {
        Row: {
          id: string;
          delivery_id: string;
          load_id: string;
          shipper_id: string;
          driver_id: string;
          amount: number;
          platform_fee: number;
          driver_payout: number;
          currency: string;
          status: PaymentStatus;
          payment_reference: string | null;
          payment_provider: string | null;
          held_at: string | null;
          released_at: string | null;
          refunded_at: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["payments"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
      };
      conversations: {
        Row: {
          id: string;
          load_id: string | null;
          delivery_id: string | null;
          shipper_id: string;
          driver_id: string;
          last_message: string | null;
          last_message_at: string | null;
          shipper_unread: number;
          driver_unread: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["conversations"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["conversations"]["Row"]>;
      };
      chat_messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          message_type: string;
          file_url: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["chat_messages"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["chat_messages"]["Row"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string;
          data: Json;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>;
      };
      reviews: {
        Row: {
          id: string;
          delivery_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["reviews"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]>;
      };
      disputes: {
        Row: {
          id: string;
          delivery_id: string;
          raised_by_id: string;
          against_id: string;
          reason: string;
          description: string;
          evidence_urls: string[];
          status: DisputeStatus;
          resolution_notes: string | null;
          resolved_by_id: string | null;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["disputes"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["disputes"]["Row"]>;
      };
      payment_methods: {
        Row: {
          id: string;
          user_id: string;
          type: PaymentMethodType;
          account_number: string | null;
          account_name: string | null;
          proof_url: string | null;
          verification_status: PaymentMethodVerificationStatus;
          verification_notes: string | null;
          verified_at: string | null;
          verified_by: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["payment_methods"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["payment_methods"]["Row"]>;
      };
    };
    Views: {
      admin_analytics: {
        Row: {
          total_shippers: number;
          total_drivers: number;
          active_loads: number;
          active_deliveries: number;
          total_revenue: number;
          pending_kyc: number;
          open_disputes: number;
          deliveries_last_30d: number;
        };
      };
      driver_earnings: {
        Row: {
          driver_id: string;
          profile_id: string;
          full_name: string;
          total_trips: number;
          total_earned: number;
          earned_last_7d: number;
          earned_last_30d: number;
          rating: number;
          is_online: boolean;
        };
      };
    };
    Functions: {};
    Enums: {
      user_role: UserRole;
      kyc_status: KycStatus;
      load_status: LoadStatus;
      bid_status: BidStatus;
      delivery_status: DeliveryStatus;
      payment_status: PaymentStatus;
      cargo_type: CargoType;
      trailer_type: TrailerType;
      urgency_level: UrgencyLevel;
      dispute_status: DisputeStatus;
      notification_type: NotificationType;
    };
  };
}
