import React, { useContext } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Flex, HStack, Button, Link, Text } from '@chakra-ui/react';
import { AuthContext } from '../auth/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <Box bg="white" px={6} py={3} shadow="sm" mb={6} borderBottom="1px" borderColor="gray.100">
      <Flex align="center" justify="space-between">
        <HStack spacing={6}>
          <Link as={RouterLink} to="/" fontWeight="semibold" _hover={{ color: 'blue.600' }}>Dashboard</Link>
          <Link as={RouterLink} to="/marketplace" fontWeight="semibold" _hover={{ color: 'blue.600' }}>Marketplace</Link>
          <Link as={RouterLink} to="/requests" fontWeight="semibold" _hover={{ color: 'blue.600' }}>Requests</Link>
        </HStack>
        <HStack spacing={3}>
          {user ? (
            <>
              <Text color="gray.700">Hi, <b>{user.name}</b></Text>
              <Button colorScheme="red" size="sm" onClick={() => { logout(); navigate('/login'); }}>Logout</Button>
            </>
          ) : (
            <>
              <Button as={RouterLink} to="/login" variant="ghost" size="sm">Login</Button>
              <Button as={RouterLink} to="/signup" size="sm">Signup</Button>
            </>
          )}
        </HStack>
      </Flex>
    </Box>
  );
}
