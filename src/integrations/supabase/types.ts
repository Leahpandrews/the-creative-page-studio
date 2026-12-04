export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      asset_collections: {
        Row: {
          asset_id: string
          collection_id: string
          created_at: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          collection_id: string
          created_at?: string
          organization_id: string
        }
        Update: {
          asset_id?: string
          collection_id?: string
          created_at?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_collections_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_collections_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_collections_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          brand_id: string | null
          created_at: string
          created_by: string | null
          external_url: string | null
          file_name: string | null
          id: string
          is_reference: boolean
          is_sample: boolean
          kind: string
          link_source: string | null
          mime_type: string | null
          notes: string | null
          organization_id: string
          size_bytes: number | null
          storage_path: string | null
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          created_at?: string
          created_by?: string | null
          external_url?: string | null
          file_name?: string | null
          id?: string
          is_reference?: boolean
          is_sample?: boolean
          kind?: string
          link_source?: string | null
          mime_type?: string | null
          notes?: string | null
          organization_id: string
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          brand_id?: string | null
          created_at?: string
          created_by?: string | null
          external_url?: string | null
          file_name?: string | null
          id?: string
          is_reference?: boolean
          is_sample?: boolean
          kind?: string
          link_source?: string | null
          mime_type?: string | null
          notes?: string | null
          organization_id?: string
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assets_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          brand_voice: string | null
          created_at: string
          description: string | null
          fonts: string[]
          id: string
          is_sample: boolean
          name: string
          organization_id: string
          palette: NonNullable<Json>
          shop_type: string | null
          shop_url: string | null
          tagline: string | null
          target_audience: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_voice?: string | null
          created_at?: string
          description?: string | null
          fonts?: string[]
          id?: string
          is_sample?: boolean
          name: string
          organization_id: string
          palette?: NonNullable<Json>
          shop_type?: string | null
          shop_url?: string | null
          tagline?: string | null
          target_audience?: string | null
          updated_at?: string
        }
        Update: {
          brand_voice?: string | null
          created_at?: string
          description?: string | null
          fonts?: string[]
          id?: string
          is_sample?: boolean
          name?: string
          organization_id?: string
          palette?: NonNullable<Json>
          shop_type?: string | null
          shop_url?: string | null
          tagline?: string | null
          target_audience?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brands_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_briefs: {
        Row: {
          audience: string | null
          collection_id: string
          colors: NonNullable<Json>
          concept: string | null
          fonts: string[]
          motifs: string[]
          notes: string | null
          organization_id: string
          phrases: string[]
          prompts: string[]
          style_direction: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          collection_id: string
          colors?: NonNullable<Json>
          concept?: string | null
          fonts?: string[]
          motifs?: string[]
          notes?: string | null
          organization_id: string
          phrases?: string[]
          prompts?: string[]
          style_direction?: string | null
          updated_at?: string
        }
        Update: {
          audience?: string | null
          collection_id?: string
          colors?: NonNullable<Json>
          concept?: string | null
          fonts?: string[]
          motifs?: string[]
          notes?: string | null
          organization_id?: string
          phrases?: string[]
          prompts?: string[]
          style_direction?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_briefs_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: true
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_briefs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          brand_id: string | null
          cover_color: string | null
          created_at: string
          created_by: string | null
          id: string
          is_sample: boolean
          name: string
          organization_id: string
          source_idea_id: string | null
          status: Database["public"]["Enums"]["pipeline_status"]
          summary: string | null
          target_launch_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          cover_color?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_sample?: boolean
          name: string
          organization_id: string
          source_idea_id?: string | null
          status?: Database["public"]["Enums"]["pipeline_status"]
          summary?: string | null
          target_launch_date?: string | null
          updated_at?: string
        }
        Update: {
          brand_id?: string | null
          cover_color?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_sample?: boolean
          name?: string
          organization_id?: string
          source_idea_id?: string | null
          status?: Database["public"]["Enums"]["pipeline_status"]
          summary?: string | null
          target_launch_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collections_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collections_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collections_source_idea_fk"
            columns: ["source_idea_id"]
            isOneToOne: true
            referencedRelation: "ideas"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverables: {
        Row: {
          collection_id: string
          created_at: string
          done: boolean
          id: string
          organization_id: string
          product_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          done?: boolean
          id?: string
          organization_id: string
          product_type?: string | null
          title: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          done?: boolean
          id?: string
          organization_id?: string
          product_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverables_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ideas: {
        Row: {
          archived_at: string | null
          brand_id: string | null
          converted_collection_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_sample: boolean
          kind: string
          niche: string | null
          organization_id: string
          priority: string
          product_types: string[]
          research_notes: string | null
          season: string | null
          source_url: string | null
          status: Database["public"]["Enums"]["pipeline_status"]
          tags: string[]
          target_audience: string | null
          target_launch_date: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brand_id?: string | null
          converted_collection_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_sample?: boolean
          kind?: string
          niche?: string | null
          organization_id: string
          priority?: string
          product_types?: string[]
          research_notes?: string | null
          season?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["pipeline_status"]
          tags?: string[]
          target_audience?: string | null
          target_launch_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          brand_id?: string | null
          converted_collection_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_sample?: boolean
          kind?: string
          niche?: string | null
          organization_id?: string
          priority?: string
          product_types?: string[]
          research_notes?: string | null
          season?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["pipeline_status"]
          tags?: string[]
          target_audience?: string | null
          target_launch_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ideas_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ideas_converted_collection_id_fkey"
            columns: ["converted_collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ideas_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          organization_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          organization_id: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          collection_id: string
          created_at: string
          done: boolean
          due_date: string | null
          id: string
          organization_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          done?: boolean
          due_date?: string | null
          id?: string
          organization_id: string
          title: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          done?: boolean
          due_date?: string | null
          id?: string
          organization_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      convert_idea_to_collection: { Args: { _idea: string }; Returns: string }
      create_workspace: { Args: { _name: string }; Returns: string }
      is_org_member: { Args: { _org: string }; Returns: boolean }
      is_org_owner: { Args: { _org: string }; Returns: boolean }
      remove_sample_data: { Args: { _org: string }; Returns: undefined }
      seed_sample_data: { Args: { _org: string }; Returns: undefined }
    }
    Enums: {
      member_role: "owner" | "editor"
      pipeline_status:
        | "captured"
        | "research"
        | "planning"
        | "design"
        | "qa"
        | "listing_prep"
        | "published"
        | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      member_role: ["owner", "editor"],
      pipeline_status: [
        "captured",
        "research",
        "planning",
        "design",
        "qa",
        "listing_prep",
        "published",
        "archived",
      ],
    },
  },
} as const
