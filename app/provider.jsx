"use client";
import { supabase } from '../lib/supabaseClient';
import React, { useEffect, useState, useContext } from 'react';
import { UserDetailContext } from '../context/UserDetailContext';
import { UserDataContext } from '../context/UserDataContext';

function Provider({ children }) {
  const [user, setUser] = useState();

  useEffect(() => {
    CreateNewUser();
  }, []);

  const CreateNewUser = () => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user?.email) return;

      let { data: Users } = await supabase
        .from('Users')
        .select("*")
        .eq('email', user?.email);

      console.log(Users);

      if (Users?.length === 0) {
        // Determine if user signed up with email/password or Google
        const isEmailSignup = !user?.user_metadata?.name && !user?.user_metadata?.picture;

        const { data, error } = await supabase.from("Users").insert([
          {
            name: user?.user_metadata?.name || null,
            email: user?.email,
            picture: user?.user_metadata?.picture || null,
            isPremium: false,
            signupMethod: isEmailSignup ? 'email' : 'google'
          }
        ]);

        if (error) {
          console.error('Error creating user:', error);
        } else {
          console.log('New user created:', data);
        }

        // Fetch the created user data
        const { data: newUser } = await supabase
          .from('Users')
          .select("*")
          .eq('email', user?.email)
          .single();

        setUser(newUser);
        return;
      }

      setUser(Users?.[0]);
    });
  };

  return (
    <UserDetailContext.Provider value={{ user, setUser }}>
      <UserDataContext.Provider value={{ user, setUser }}>
        <div>{children}</div>
      </UserDataContext.Provider>
    </UserDetailContext.Provider>
  );
}

export default Provider;

export const useUser = () => {
  const context = useContext(UserDetailContext);
  return context;
};
