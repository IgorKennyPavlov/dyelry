import { Redirect } from 'expo-router'

import { UserSelector } from '@/features/profiles/user-selector'
import { getActiveUsername, useUsersStore } from '@/store/persistent-store/users-store'

const Home = () => (useUsersStore(getActiveUsername) ? <Redirect href="/session" /> : <UserSelector />)

export default Home
