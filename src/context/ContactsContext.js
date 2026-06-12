import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { supabase } from '../services/supabase';

const ContactsContext = createContext(null);

const initialState = {
  contacts: [],
  groups: [],
  loading: false,
  error: null,
  searchQuery: '',
  selectedGroup: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_CONTACTS':
      return { ...state, contacts: action.payload, loading: false, error: null };
    case 'DELETE_CONTACT':
      return { ...state, contacts: state.contacts.filter(c => c.id !== action.payload) };
    case 'SET_GROUPS':
      return { ...state, groups: action.payload };
    case 'ADD_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'DELETE_GROUP':
      return { ...state, groups: state.groups.filter(g => g.id !== action.payload) };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };
    case 'SET_SELECTED_GROUP':
      return { ...state, selectedGroup: action.payload };
    default:
      return state;
  }
}

export function ContactsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchContacts = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, contact_groups(group_id, groups(id, name, color))')
        .order('first_name', { ascending: true });
      if (error) throw error;
      dispatch({ type: 'SET_CONTACTS', payload: data || [] });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    }
  }, []);

  const addContact = useCallback(async (contactData) => {
    try {
      const { groups: groupIds, ...contact } = contactData;
      const { data, error } = await supabase
        .from('contacts')
        .insert(contact)
        .select()
        .single();
      if (error) throw error;
      if (groupIds?.length) {
        await supabase.from('contact_groups').insert(
          groupIds.map(gid => ({ contact_id: data.id, group_id: gid }))
        );
      }
      await fetchContacts();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  }, [fetchContacts]);

  const updateContact = useCallback(async (id, contactData) => {
    try {
      const { groups: groupIds, ...contact } = contactData;
      const { data, error } = await supabase
        .from('contacts')
        .update(contact)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      if (groupIds !== undefined) {
        await supabase.from('contact_groups').delete().eq('contact_id', id);
        if (groupIds.length) {
          await supabase.from('contact_groups').insert(
            groupIds.map(gid => ({ contact_id: id, group_id: gid }))
          );
        }
      }
      await fetchContacts();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  }, [fetchContacts]);

  const deleteContact = useCallback(async (id) => {
    try {
      const { error } = await supabase.from('contacts').delete().eq('id', id);
      if (error) throw error;
      dispatch({ type: 'DELETE_CONTACT', payload: id });
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  }, []);

  const fetchGroups = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('groups').select('*').order('name');
      if (error) throw error;
      dispatch({ type: 'SET_GROUPS', payload: data || [] });
    } catch (err) {
      console.error('fetchGroups:', err.message);
    }
  }, []);

  const addGroup = useCallback(async (name, color) => {
    try {
      const { data, error } = await supabase
        .from('groups').insert({ name, color }).select().single();
      if (error) throw error;
      dispatch({ type: 'ADD_GROUP', payload: data });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  }, []);

  const deleteGroup = useCallback(async (id) => {
    try {
      const { error } = await supabase.from('groups').delete().eq('id', id);
      if (error) throw error;
      dispatch({ type: 'DELETE_GROUP', payload: id });
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  }, []);

  const filteredContacts = state.contacts.filter(contact => {
    const matchesSearch = state.searchQuery
      ? `${contact.first_name} ${contact.last_name} ${contact.phone}`
          .toLowerCase()
          .includes(state.searchQuery.toLowerCase())
      : true;
    const matchesGroup = state.selectedGroup
      ? contact.contact_groups?.some(cg => cg.group_id === state.selectedGroup)
      : true;
    return matchesSearch && matchesGroup;
  });

  const value = {
    ...state,
    filteredContacts,
    fetchContacts,
    addContact,
    updateContact,
    deleteContact,
    fetchGroups,
    addGroup,
    deleteGroup,
    setSearch: (q) => dispatch({ type: 'SET_SEARCH', payload: q }),
    setSelectedGroup: (g) => dispatch({ type: 'SET_SELECTED_GROUP', payload: g }),
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
}

export const useContacts = () => {
  const ctx = useContext(ContactsContext);
  if (!ctx) throw new Error('useContacts must be used within ContactsProvider');
  return ctx;
};